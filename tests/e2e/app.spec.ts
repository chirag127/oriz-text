import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const TOOL_SLUGS = [
  'word-counter',
  'readability',
  'language-detector',
  'unicode-inspector',
  'case-converter',
  'text-cleaner',
  'line-tools',
  'find-replace',
  'slug-generator',
  'fancy-text',
  'text-diff',
  'markdown-editor',
  'text-to-speech',
  'transliterate',
  'translate',
  'lorem-ipsum',
  'name-generator',
  'summarizer',
  'rewriter',
  'writing-assistant',
  'headline-ideas',
] as const;

const ROUTES = ['/', ...TOOL_SLUGS.map((s) => `/${s}/`), '/settings/', '/privacy/'];

async function expectNoSeriousViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const severe = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(
    severe.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
  ).toEqual([]);
}

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

async function jsonLdTypes(page: Page): Promise<string[]> {
  return page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
    nodes.flatMap((n) => {
      const data = JSON.parse(n.textContent ?? '{}') as {
        '@type'?: string;
        '@graph'?: { '@type': string }[];
      };
      return data['@graph'] ? data['@graph'].map((g) => g['@type']) : [data['@type'] ?? ''];
    }),
  );
}

for (const route of ROUTES) {
  test(`smoke: ${route} loads cleanly and passes axe`, async ({ page }) => {
    const errors = trackErrors(page);
    const response = await page.goto(`/text${route}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://oriz.in/text${route}`,
    );
    if (route !== '/' && route !== '/settings/' && route !== '/privacy/') {
      expect(await jsonLdTypes(page)).toEqual(
        expect.arrayContaining(['WebApplication', 'HowTo', 'FAQPage', 'BreadcrumbList']),
      );
    }
    await expectNoSeriousViolations(page);
    expect(errors).toEqual([]);
  });
}

test('smoke: unknown route renders the 404 page', async ({ page }) => {
  const response = await page.goto('/text/does-not-exist/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
  await expectNoSeriousViolations(page);
});

test('smoke: dark mode passes axe on a tool page', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/text/word-counter/');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expectNoSeriousViolations(page);
});

test('word counter updates counts as you type', async ({ page }) => {
  await page.goto('/text/word-counter/');
  await page.getByTestId('word-counter-input').fill('One two three. Four five!');
  const stats = page.getByTestId('word-counter-stats');
  await expect(stats.getByText('Words').locator('..')).toContainText('5');
  await expect(stats.getByText('Sentences').locator('..')).toContainText('2');
});

test('case converter makes snake_case per line', async ({ page }) => {
  await page.goto('/text/case-converter/');
  await page.getByTestId('case-input').fill('First Name\nlastName');
  await page.getByRole('button', { name: 'snake_case' }).click();
  await expect(page.getByTestId('case-output')).toHaveValue('first_name\nlast_name');
});

test('find and replace uses regex groups', async ({ page }) => {
  await page.goto('/text/find-replace/');
  await expect(page.getByTestId('find-output')).toHaveValue(/98765-43210/);
  await expect(page.getByTestId('find-count')).toHaveText('2 matches replaced.');
});

test('text diff reports added and removed lines', async ({ page }) => {
  await page.goto('/text/text-diff/');
  await page.getByTestId('diff-left').fill('a\nb\nc');
  await page.getByTestId('diff-right').fill('a\nB\nc\nd');
  await expect(page.getByTestId('diff-summary')).toHaveText('2 added, 1 removed, 2 unchanged lines.');
});

test('markdown editor renders a sanitized preview', async ({ page }) => {
  await page.goto('/text/markdown-editor/');
  await page.getByTestId('md-input').fill('# Hello\n\n<img src=x onerror="alert(1)">\n\n- item');
  const preview = page.getByTestId('md-preview');
  await expect(preview.locator('h1#hello')).toHaveText('Hello');
  await expect(preview.locator('li')).toHaveText('item');
  await expect(preview.locator('img')).not.toHaveAttribute('onerror', /.*/);
});

test('transliterate converts ITRANS to Devanagari', async ({ page }) => {
  await page.goto('/text/transliterate/');
  await page.getByTestId('translit-input').fill('namaste');
  await expect(page.getByTestId('translit-output')).toHaveValue('नमस्ते');
});

test('language detector identifies Hindi offline', async ({ page }) => {
  await page.goto('/text/language-detector/');
  await expect(page.getByTestId('lang-detect-result')).toContainText('Hindi');
});

test('AI button asks for consent once before sending', async ({ page }) => {
  await page.goto('/text/rewriter/');
  await page.getByRole('button', { name: 'Rewrite with AI' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).toContainText('Use AI features?');
});

test('settings page hydrates cleanly when local AI usage is stored', async ({ page }) => {
  await page.goto('/text/settings/');
  await page.evaluate(() => {
    const day = new Date();
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    localStorage.setItem('oz-ai:usage', JSON.stringify({ [key]: { pollinations: 1, g4f: 1 } }));
  });
  const errors = trackErrors(page);
  await page.reload();
  await expect(page.locator('li[data-provider="pollinations"] [data-usage]')).toContainText('1');
  expect(errors).toEqual([]);
});

test('sidebar link navigates between tools', async ({ page }) => {
  await page.goto('/text/');
  await page.locator('[data-slot="site-sidebar"]').getByRole('link', { name: 'Case converter' }).click();
  await expect(page).toHaveURL(/\/text\/case-converter\/$/);
  await expect(page.locator('h1')).toHaveText('Case converter');
});

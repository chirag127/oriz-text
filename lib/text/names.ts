// Pure deterministic name generator + availability heuristics, migrated from oriz-name.

export type Vibe = 'techy' | 'playful' | 'luxe' | 'minimal' | 'retro' | 'organic' | 'edgy' | 'friendly';

export type NameKind = 'brand' | 'product' | 'startup' | 'username' | 'repo';

export interface GenOptions {
  readonly keywords: readonly string[];
  readonly vibe: Vibe;
  readonly kind: NameKind;
  readonly count?: number;
  readonly maxLen?: number;
  readonly seed?: number;
}

export interface Availability {
  readonly likelihood: number;
  readonly label: 'likely taken' | 'contested' | 'possibly free' | 'likely free';
  readonly reasons: readonly string[];
  readonly links: readonly { readonly label: string; readonly href: string }[];
}

export interface NameResult {
  readonly name: string;
  readonly handle: string;
  readonly score: number;
  readonly technique: string;
  readonly availability: Availability;
}

/** Mulberry32 deterministic PRNG. */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)] as T;
}

const PREFIX: Record<Vibe, readonly string[]> = {
  techy: ['neo', 'cy', 'quant', 'byte', 'hyper', 'nano', 'flux', 'core', 'vel'],
  playful: ['zoo', 'bub', 'pop', 'wig', 'doo', 'yum', 'boo', 'jib', 'kip'],
  luxe: ['au', 'noir', 'velv', 'lux', 'opul', 'reg', 'ivo', 'sable', 'lume'],
  minimal: ['ka', 'lo', 'so', 'mu', 'ai', 'ora', 'evo', 'una', 'ivo'],
  retro: ['neon', 'vox', 'astro', 'rocket', 'chrome', 'volt', 'nova', 'jet', 'atom'],
  organic: ['ever', 'terra', 'ver', 'flora', 'root', 'bloom', 'sol', 'mos', 'fern'],
  edgy: ['rax', 'vex', 'kro', 'zyn', 'grit', 'ryn', 'drax', 'nyx', 'skar'],
  friendly: ['happy', 'good', 'buddy', 'hey', 'warm', 'sunny', 'nest', 'kind', 'cozy'],
};

const SUFFIX: Record<Vibe, readonly string[]> = {
  techy: ['ify', 'ly', 'io', 'ex', 'labs', 'stack', 'grid', 'sync', 'ar'],
  playful: ['oo', 'zy', 'sy', 'kins', 'ito', 'aroo', 'ster', 'pop', 'y'],
  luxe: ['aire', 'elle', 'oir', 'esse', 'ova', 'ique', 'ari', 'eux', 'ora'],
  minimal: ['o', 'a', 'i', 'ly', 'io', 'ai', 'u', 'e', 'is'],
  retro: ['tron', 'wave', 'max', 'star', 'ago', 'orama', 'ex', '77', 'burst'],
  organic: ['leaf', 'root', 'grove', 'field', 'seed', 'bloom', 'wild', 'nest', 'ora'],
  edgy: ['x', 'core', 'rift', 'byte', 'z', 'volt', 'raze', 'on', 'vex'],
  friendly: ['pal', 'bee', 'mate', 'nest', 'hub', 'ly', 'wave', 'spot', 'joy'],
};

const SEEDWORDS: Record<Vibe, readonly string[]> = {
  techy: ['spark', 'pixel', 'logic', 'orbit', 'signal', 'vector', 'cloud', 'forge'],
  playful: ['jelly', 'giggle', 'pickle', 'noodle', 'wiggle', 'muffin', 'bounce'],
  luxe: ['velvet', 'marble', 'amber', 'silk', 'crystal', 'onyx', 'pearl', 'gold'],
  minimal: ['calm', 'clear', 'plain', 'north', 'still', 'zen', 'line', 'form'],
  retro: ['diner', 'cruiser', 'jukebox', 'chrome', 'sunset', 'cassette', 'arcade'],
  organic: ['meadow', 'harvest', 'willow', 'cedar', 'river', 'honey', 'clover'],
  edgy: ['razor', 'venom', 'shadow', 'ember', 'raven', 'storm', 'blade', 'ash'],
  friendly: ['cocoa', 'pillow', 'sunday', 'garden', 'porch', 'hearth', 'wave'],
};

const COMMON_TLD_WORDS = new Set([
  'app',
  'get',
  'go',
  'my',
  'the',
  'best',
  'top',
  'pro',
  'hub',
  'now',
  'cloud',
  'data',
  'shop',
  'store',
]);

const VOWELS = 'aeiou';
const title = (s: string): string => (s ? (s[0] ?? '').toUpperCase() + s.slice(1) : s);
const cleanKeyword = (k: string): string => k.toLowerCase().replace(/[^a-z0-9]/g, '');

function blend(a: string, b: string): string {
  if (!a || !b) return a + b;
  const head = a.slice(0, Math.max(2, Math.ceil(a.length * 0.6)));
  let tail = b;
  for (let i = 0; i < b.length; i += 1) {
    if (VOWELS.includes(b[i] ?? '')) {
      tail = b.slice(i);
      break;
    }
  }
  return head + tail;
}

function devowel(s: string): string {
  if (s.length < 5) return s;
  const idx = s.slice(2).search(/[aeiou]/);
  if (idx === -1) return s;
  const at = idx + 2;
  return at >= s.length - 1 ? s : s.slice(0, at) + s.slice(at + 1);
}

/** Brandability heuristic, 1 to 100. */
export function scoreName(name: string): number {
  const n = name.toLowerCase();
  let s = 60;
  const len = n.length;
  if (len >= 4 && len <= 9) s += 15;
  else if (len <= 3 || len > 13) s -= 20;
  else s -= 5;
  const vowelRatio = (n.match(/[aeiou]/g)?.length ?? 0) / Math.max(1, len);
  s += vowelRatio >= 0.3 && vowelRatio <= 0.55 ? 10 : -8;
  if (/[bcdfghjklmnpqrstvwxz]{4,}/.test(n)) s -= 15;
  if (/^([bcdfghjklmnpqrstvwxz][aeiou])+/.test(n)) s += 8;
  if (/(.)\1\1/.test(n)) s -= 10;
  if (/^[a-z]+$/.test(n)) s += 5;
  return Math.max(1, Math.min(100, Math.round(s)));
}

/** Client-side availability heuristic (no WHOIS calls) plus outbound check links. */
export function estimateAvailability(name: string): Availability {
  const n = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const reasons: string[] = [];
  let like = 55;

  if (n.length <= 4) {
    like -= 35;
    reasons.push('Very short names are nearly all taken.');
  } else if (n.length <= 6) {
    like -= 15;
    reasons.push('Short names have high competition.');
  } else if (n.length >= 10) {
    like += 20;
    reasons.push('Longer names have many more free variants.');
  }

  if (COMMON_TLD_WORDS.has(n)) {
    like -= 30;
    reasons.push('Common English word.');
  }

  const isCoined = !/^[a-z]+$/.test(name) || /[bcdfghjklmnpqrstvwxz]{3}/.test(n);
  if (isCoined) {
    like += 15;
    reasons.push('Coined spelling reduces collisions.');
  } else {
    like -= 10;
    reasons.push('Plain dictionary spelling is more likely claimed.');
  }

  if (scoreName(name) >= 80 && n.length <= 7) {
    like -= 12;
    reasons.push('Short and brandable, so higher demand.');
  }

  like = Math.max(3, Math.min(97, Math.round(like)));
  const label: Availability['label'] =
    like < 25 ? 'likely taken' : like < 50 ? 'contested' : like < 72 ? 'possibly free' : 'likely free';

  const q = encodeURIComponent(n);
  const links = [
    { label: '.com check', href: `https://www.namecheap.com/domains/registration/results/?domain=${q}.com` },
    { label: 'GitHub', href: `https://github.com/${q}` },
    { label: 'npm', href: `https://www.npmjs.com/package/${q}` },
  ];

  return { likelihood: like, label, reasons, links };
}

function toHandle(name: string, kind: NameKind): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '');
  if (kind === 'username') return `@${base}`;
  if (kind === 'repo') {
    return name
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  return `${base}.com`;
}

const TECHNIQUES = ['affix', 'blend', 'devowel', 'compound', 'coined'] as const;
type Technique = (typeof TECHNIQUES)[number];

const TECHNIQUE_LABEL: Record<Technique, string> = {
  affix: 'Affix on keyword',
  blend: 'Portmanteau blend',
  devowel: 'Dropped vowel',
  compound: 'Two-word compound',
  coined: 'Coined morphemes',
};

export function generateNames(opts: GenOptions): NameResult[] {
  const count = opts.count ?? 12;
  const maxLen = opts.maxLen ?? 14;
  const rng = makeRng(opts.seed ?? 0x9e3779b9);
  const kws = opts.keywords.map(cleanKeyword).filter(Boolean);
  const seen = new Set<string>();
  const out: NameResult[] = [];
  let tries = 0;

  while (out.length < count && tries < count * 40) {
    tries += 1;
    const seed = kws.length ? pick(kws, rng) : pick(SEEDWORDS[opts.vibe], rng);
    const t = pick(TECHNIQUES, rng);
    const pre = pick(PREFIX[opts.vibe], rng);
    const suf = pick(SUFFIX[opts.vibe], rng);
    const flavor = pick(SEEDWORDS[opts.vibe], rng);

    let raw: string;
    if (t === 'affix') raw = rng() < 0.5 ? pre + seed : seed + suf;
    else if (t === 'blend') raw = blend(seed, flavor);
    else if (t === 'devowel') raw = devowel(seed + suf);
    else if (t === 'compound') raw = seed + title(flavor);
    else raw = pre + seed.slice(0, 3) + suf;

    let name = raw.replace(/[^a-zA-Z0-9]/g, '');
    name = opts.kind === 'repo' ? name.toLowerCase() : title(name);
    if (name.length > maxLen) name = name.slice(0, maxLen);
    if (name.length < 3) continue;

    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    out.push({
      name,
      handle: toHandle(name, opts.kind),
      score: scoreName(name),
      technique: TECHNIQUE_LABEL[t],
      availability: estimateAvailability(name),
    });
  }

  return out.sort((a, b) => b.score - a.score);
}

export const VIBES: readonly Vibe[] = [
  'techy',
  'playful',
  'luxe',
  'minimal',
  'retro',
  'organic',
  'edgy',
  'friendly',
];

export const KINDS: readonly NameKind[] = ['brand', 'product', 'startup', 'username', 'repo'];

// Fails the build when out/ has more files than a Workers static-assets deploy can safely hold
// (Free plan cap is 20,000 per version; we stop at 19,000), any file is over 25 MiB, or a .map leaks.
import { readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const LIMIT = 19_000;
const MAX_BYTES = 25 * 1024 * 1024;
const out = resolve(process.cwd(), process.argv[2] ?? 'out');

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });
}

const files = walk(out);
const oversized = files.filter((f) => statSync(f).size > MAX_BYTES);
const maps = files.filter((f) => f.endsWith('.map'));
const ok = files.length <= LIMIT && oversized.length === 0 && maps.length === 0;
console.log(
  `file check ${ok ? 'OK' : 'FAILED'}: ${files.length}/${LIMIT} files, ${oversized.length} oversized, ${maps.length} .map files`,
);
if (!ok) {
  for (const f of [...oversized, ...maps]) console.error(`  ${f}`);
  process.exit(1);
}

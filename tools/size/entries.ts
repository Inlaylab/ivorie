// Size budget for every entry of @inlaylab/ivorie: the built entry and its third-party code, minified and
// gzipped, against tools/size/budgets.json. Angular and the other ivorie entries are external: an app ships
// them once. Run after `ng build ui`.
// Usage: node tools/size/entries.ts
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const DIST = 'dist/ui/fesm2022';
const BUDGETS = 'tools/size/budgets.json';
const PREFIX = 'inlaylab-ivorie-';

/** Entries over budget or without one, as messages. Sizes and budgets in kB gzipped. */
export function overBudget(sizes: Record<string, number>, budgets: Record<string, number>): string[] {
  const errors = Object.entries(sizes).flatMap(([name, kb]) =>
    !(name in budgets)
      ? [`${name}: ${kb.toFixed(1)} kB has no budget. Add it to ${BUDGETS}.`]
      : kb > budgets[name]
        ? [`${name}: ${kb.toFixed(1)} kB is over its ${budgets[name]} kB budget.`]
        : [],
  );
  const gone = Object.keys(budgets).filter((name) => !(name in sizes));
  return [...errors, ...gone.map((name) => `${name}: has a budget but no entry. Remove it from ${BUDGETS}.`)];
}

async function gzippedKb(file: string): Promise<number> {
  const result = await build({
    entryPoints: [file],
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    write: false,
    logLevel: 'error',
    external: ['@angular/*', '@inlaylab/ivorie', '@inlaylab/ivorie/*'],
  });
  return gzipSync(result.outputFiles[0].contents).length / 1000;
}

if (import.meta.main) {
  if (!existsSync(DIST)) {
    console.error(`${DIST} is missing. Run \`npx ng build ui\` first.`);
    process.exit(1);
  }
  const files = readdirSync(DIST).filter((f) => f.startsWith(PREFIX) && f.endsWith('.mjs'));
  const sizes: Record<string, number> = {};
  for (const f of files) sizes[f.slice(PREFIX.length, -4)] = await gzippedKb(join(DIST, f));
  const budgets: Record<string, number> = JSON.parse(readFileSync(BUDGETS, 'utf8'));
  const errors = overBudget(sizes, budgets);
  const total = Object.values(sizes).reduce((a, b) => a + b, 0);
  console.log(`${files.length} entries, ${total.toFixed(1)} kB gz in all; largest: ${Object.entries(sizes).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, kb]) => `${n} ${kb.toFixed(1)}`).join(', ')}`);
  for (const e of errors) console.error(e);
  if (errors.length) process.exit(1);
}

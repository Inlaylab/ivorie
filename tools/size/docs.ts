// Size budget for the docs first load (and, JS only, a template's): the scripts and stylesheets the prerendered home page loads, each
// gzipped, as a visitor downloads them. Raw bytes overstate CSS, which repeats selectors and compresses well.
// Run after `ng build docs`.
// Usage: node tools/size/docs.ts [browserDir limitKb], default the docs. With arguments, only scripts count.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

// About 10% over the home page's first load when set (285 kB gz on 2026-12-11, 111 entries). CSS counts too, and
// grows with every part.
const DOCS_LIMIT_KB = 312;

/** Local .js and .css files the page loads at once: module scripts, stylesheets and module preloads. */
export function firstLoadFiles(html: string): string[] {
  const tags = html.match(/<(script|link)\b[^>]*>/g) ?? [];
  const files = tags.flatMap((tag) => {
    const url = /\b(?:src|href)="([^"]+)"/.exec(tag)?.[1] ?? '';
    const loads = tag.startsWith('<script') || /\brel="(stylesheet|modulepreload)"/.test(tag);
    return loads && /^[\w./-]+\.(js|css)$/.test(url) && !url.startsWith('//') ? [url.replace(/^\.?\//, '')] : [];
  });
  return [...new Set(files)];
}

if (import.meta.main) {
  const [dir, limit] = process.argv.slice(2);
  const BROWSER = dir ?? 'dist/docs/browser';
  const LIMIT_KB = Number(limit ?? DOCS_LIMIT_KB);
  const index = join(BROWSER, 'index.html');
  if (!existsSync(index)) {
    console.error(`${index} is missing. Build the app first.`);
    process.exit(1);
  }
  const files = firstLoadFiles(readFileSync(index, 'utf8')).filter((f) => !dir || f.endsWith('.js'));
  const kb = files.reduce((sum, f) => sum + gzipSync(readFileSync(join(BROWSER, f))).length / 1000, 0);
  console.log(`${BROWSER} first load: ${files.length} files, ${kb.toFixed(1)} kB gz (budget ${LIMIT_KB} kB)`);
  if (!files.length || kb > LIMIT_KB) {
    console.error(files.length ? `${BROWSER}: first load is over its ${LIMIT_KB} kB budget.` : 'no scripts or stylesheets found in index.html.');
    process.exit(1);
  }
}

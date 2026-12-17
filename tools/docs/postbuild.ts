// After `ng build docs`: static hosts serve 404.html for unknown paths.
// Usage: node tools/docs/postbuild.ts [--verify]
// --verify: also check that the home page, 404.html and every docs page were prerendered.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const BROWSER = 'dist/docs/browser';

// A shared link shows the page's own title and text. They are known only after the prerender.
let shared = 0;
for (const file of readdirSync(BROWSER, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('index.html'))) {
  const html = readFileSync(`${BROWSER}/${file}`, 'utf8');
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1];
  const text = /<meta name="description" content="([^"]*)"/.exec(html)?.[1];
  // The template demos have no share tags, and a second run finds its own.
  if (!title || !text || !html.includes('property="og:image"') || html.includes('property="og:title"')) continue;
  const tags = `<meta property="og:title" content="${title.replaceAll('"', '&quot;')}"><meta property="og:description" content="${text}">`;
  writeFileSync(`${BROWSER}/${file}`, html.replace('<meta property="og:type"', () => `${tags}<meta property="og:type"`));
  shared++;
}
console.log(`docs: share titles on ${shared} pages`);

copyFileSync(`${BROWSER}/not-found/index.html`, `${BROWSER}/404.html`);
console.log('docs: 404.html written');

// 1.6: the roadmap page became the changelog. A static redirect, so old links never show "Not found" first.
mkdirSync(`${BROWSER}/roadmap`, { recursive: true });
writeFileSync(
  `${BROWSER}/roadmap/index.html`,
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Changelog · Ivorie</title>' +
    '<meta http-equiv="refresh" content="0; url=../changelog/"><link rel="canonical" href="../changelog/">' +
    '</head><body><a href="../changelog/">The roadmap is now the changelog.</a></body></html>\n',
);
console.log('docs: roadmap/index.html redirects to the changelog');

if (process.argv.includes('--verify')) {
  const pages = readFileSync('apps/docs/src/generated/pages.ts', 'utf8');
  const slugs = [...pages.matchAll(/slug: "([^"]+)"/g)].map((m) => m[1]);
  // Every page llms.txt links.
  const md = existsSync(`${BROWSER}/llms.txt`) ? [...readFileSync(`${BROWSER}/llms.txt`, 'utf8').matchAll(/docs\/[a-z-]+\.md/g)].map((m) => m[0]) : [];
  const want = ['index.html', '404.html', 'changelog/index.html', 'changelog.xml', 'llms.txt', 'roadmap/index.html', ...slugs.map((s) => `docs/${s}/index.html`), ...md];
  const missing = want.filter((f) => !existsSync(`${BROWSER}/${f}`));
  if (!readFileSync(`${BROWSER}/index.html`, 'utf8').includes('property="og:title"')) missing.push('og:title on the home page');
  if (!existsSync(`${BROWSER}/social.png`)) missing.push('social.png');
  if (missing.length) {
    console.error(`FAIL docs verify: missing ${missing.join(', ')}`);
    process.exit(1);
  }
  console.log(`PASS docs verify: ${want.length} files`);
}

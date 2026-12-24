// After `ng build docs`: static hosts serve 404.html for unknown paths.
// Usage: node tools/docs/postbuild.ts [--verify]
// --verify: also check that the home page, 404.html and every docs page were prerendered.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { SITE } from './plain.ts';
import { jsonLdTag, markdownUrl, robotsTxt, siteUrl, sitemapXml, structuredData, unescapeHtml } from './seo.ts';

const BROWSER = 'dist/docs/browser';

// A shared link shows the page's own title and text. They are known only after the prerender.
let shared = 0;
for (const file of readdirSync(BROWSER, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('index.html'))) {
  const html = readFileSync(`${BROWSER}/${file}`, 'utf8');
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1];
  const text = /<meta name="description" content="([^"]*)"/.exec(html)?.[1];
  // The template demos have no share tags, and a second run finds its own.
  if (!title || !text || !html.includes('property="og:image"') || html.includes('property="og:title"')) continue;
  const tags = `<meta property="og:title" content="${title.replaceAll('"', '&quot;')}"><meta property="og:description" content="${text}"><meta name="twitter:title" content="${title.replaceAll('"', '&quot;')}"><meta name="twitter:description" content="${text}">`;
  writeFileSync(`${BROWSER}/${file}`, html.replace('<meta property="og:type"', () => `${tags}<meta property="og:type"`));
  shared++;
}
console.log(`docs: share titles on ${shared} pages`);

// The headline font is preloaded, so the first screen does not reflow when it arrives. Its name has a build hash.
const font = readdirSync(`${BROWSER}/media`).find((f) => /^aspekta-latin-wght-normal-[\w-]+\.woff2$/.test(f));
if (!font) throw new Error('docs: the Aspekta latin file is not in media/');
const preload = `<link rel="preload" href="media/${font}" as="font" type="font/woff2" crossorigin>`;
let preloaded = 0;
for (const file of readdirSync(BROWSER, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'))) {
  const html = readFileSync(`${BROWSER}/${file}`, 'utf8');
  // Site pages only: the template demos and redirect pages have no share image. A second run finds its own link.
  if (!html.includes('property="og:image"') || html.includes(preload)) continue;
  writeFileSync(`${BROWSER}/${file}`, html.replace('<link rel="icon"', () => `${preload}<link rel="icon"`));
  preloaded++;
}
console.log(`docs: headline font preloaded on ${preloaded} pages`);

// Search engines get one address per page: a canonical link in the page, and the list of them in sitemap.xml.
// They also get schema.org data, and AI tools get a link to the page's Markdown copy.
const urls: string[] = [];
for (const file of readdirSync(BROWSER, { recursive: true, encoding: 'utf8' })) {
  const url = siteUrl(file);
  if (!url) continue;
  const html = readFileSync(`${BROWSER}/${file}`, 'utf8');
  // Redirect pages have no share image.
  if (!html.includes('property="og:image"')) continue;
  urls.push(url);
  // A second run finds its own link.
  if (html.includes('rel="canonical"')) continue;
  const title = unescapeHtml(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '');
  const text = unescapeHtml(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '');
  const md = markdownUrl(url);
  const alternate = md && existsSync(`${BROWSER}/${md.slice(SITE.length)}`) ? `<link rel="alternate" type="text/markdown" href="${md}">` : '';
  const head = `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">${alternate}${jsonLdTag(structuredData(url, title, text))}`;
  writeFileSync(`${BROWSER}/${file}`, html.replace('<link rel="icon"', () => `${head}<link rel="icon"`));
}
writeFileSync(`${BROWSER}/sitemap.xml`, sitemapXml(urls));
writeFileSync(`${BROWSER}/robots.txt`, robotsTxt());
console.log(`docs: sitemap.xml lists ${urls.length} pages`);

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
  const want = ['index.html', '404.html', 'changelog/index.html', 'changelog.xml', 'llms.txt', 'llms-full.txt', 'sitemap.xml', 'robots.txt', 'roadmap/index.html', ...slugs.map((s) => `docs/${s}/index.html`), ...md];
  const missing = want.filter((f) => !existsSync(`${BROWSER}/${f}`));
  if (!readFileSync(`${BROWSER}/index.html`, 'utf8').includes('property="og:title"')) missing.push('og:title on the home page');
  if (!readFileSync(`${BROWSER}/index.html`, 'utf8').includes('rel="preload" href="media/aspekta-latin')) missing.push('the font preload on the home page');
  if (!existsSync(`${BROWSER}/social.png`)) missing.push('social.png');
  // Structured data parses, and a docs page links its Markdown copy.
  for (const [file, types] of [['index.html', ['WebSite', 'SoftwareSourceCode']], ['docs/button/index.html', ['BreadcrumbList', 'TechArticle']]] as const) {
    const html = existsSync(`${BROWSER}/${file}`) ? readFileSync(`${BROWSER}/${file}`, 'utf8') : '';
    const raw = /<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)?.[1];
    let found: string[] = [];
    try {
      found = JSON.parse(raw ?? '[]').map((d: { '@type': string }) => d['@type']);
    } catch {}
    if (types.join() !== found.join()) missing.push(`structured data ${types.join('+')} in ${file}`);
  }
  if (!readFileSync(`${BROWSER}/docs/button/index.html`, 'utf8').includes(`<link rel="alternate" type="text/markdown" href="${SITE}docs/button.md">`)) missing.push('the Markdown link in docs/button/index.html');
  const sitemap = existsSync(`${BROWSER}/sitemap.xml`) ? readFileSync(`${BROWSER}/sitemap.xml`, 'utf8') : '';
  missing.push(...slugs.filter((s) => !sitemap.includes(`/docs/${s}/<`)).map((s) => `docs/${s}/ in sitemap.xml`));
  if (missing.length) {
    console.error(`FAIL docs verify: missing ${missing.join(', ')}`);
    process.exit(1);
  }
  console.log(`PASS docs verify: ${want.length} files`);
}

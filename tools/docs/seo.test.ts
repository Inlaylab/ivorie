import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jsonLdTag, markdownUrl, robotsTxt, siteUrl, sitemapXml, structuredData, unescapeHtml } from './seo.ts';

test('a page has one address, with the trailing slash the static host redirects to', () => {
  assert.equal(siteUrl('index.html'), 'https://ivorie.inlaylab.dev/');
  assert.equal(siteUrl('docs/button/index.html'), 'https://ivorie.inlaylab.dev/docs/button/');
  assert.equal(siteUrl('docs\\button\\index.html'), 'https://ivorie.inlaylab.dev/docs/button/');
});

test('previews, block tabs, template demos and the 404 page are not for search', () => {
  for (const file of ['preview/block/login-01/index.html', 'view/block/login-01/index.html', 'demo/landing/index.html', 'not-found/index.html', '404.html']) {
    assert.equal(siteUrl(file), null, file);
  }
});

test('the sitemap lists each address once, in order, and robots.txt points to it', () => {
  const xml = sitemapXml(['https://a/docs/', 'https://a/']);
  assert.deepEqual([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]), ['https://a/', 'https://a/docs/']);
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.equal(robotsTxt(), 'User-agent: *\nAllow: /\n\nSitemap: https://ivorie.inlaylab.dev/sitemap.xml\n');
});

test('the home page is described as a website and as library source code', () => {
  const data = structuredData('https://ivorie.inlaylab.dev/', 'Ivorie · Angular UI components', 'Angular components.');
  assert.deepEqual(data.map((d) => d['@type']), ['WebSite', 'SoftwareSourceCode']);
  assert.equal(data[1]['codeRepository'], 'https://github.com/Inlaylab/ivorie');
  assert.equal(data[1]['license'], 'https://opensource.org/license/mit');
});

test('a docs page is an article with a trail, and other pages have the trail only', () => {
  const doc = structuredData('https://ivorie.inlaylab.dev/docs/button/', 'Button · Ivorie', 'A styled button.');
  assert.deepEqual(doc.map((d) => d['@type']), ['BreadcrumbList', 'TechArticle']);
  assert.equal(doc[1]['headline'], 'Button');
  assert.deepEqual(
    (doc[0]['itemListElement'] as { name: string; item: string }[]).map((e) => [e.name, e.item]),
    [['Ivorie', 'https://ivorie.inlaylab.dev/'], ['Button', 'https://ivorie.inlaylab.dev/docs/button/']],
  );
  assert.deepEqual(structuredData('https://ivorie.inlaylab.dev/blocks/', 'Blocks · Ivorie', 'x').map((d) => d['@type']), ['BreadcrumbList']);
});

test('structured data sits in a script tag that cannot be closed by its own text', () => {
  const tag = jsonLdTag([{ '@type': 'WebSite', name: '</script><b>' }]);
  assert.match(tag, /^<script type="application\/ld\+json">.*<\/script>$/);
  assert.equal(tag.slice(1).includes('</script><b>'), false);
  assert.equal(JSON.parse(tag.replace(/^<script[^>]*>|<\/script>$/g, ''))[0].name, '</script><b>');
});

test('a docs page links its Markdown copy, and no other page does', () => {
  assert.equal(markdownUrl('https://ivorie.inlaylab.dev/docs/button/'), 'https://ivorie.inlaylab.dev/docs/button.md');
  assert.equal(markdownUrl('https://ivorie.inlaylab.dev/blocks/'), null);
  assert.equal(markdownUrl('https://ivorie.inlaylab.dev/'), null);
});

test('titles and descriptions read back from HTML attributes and text', () => {
  assert.equal(unescapeHtml('A &amp; B &quot;c&quot; &#39;d&#39; &lt;e&gt;'), `A & B "c" 'd' <e>`);
});

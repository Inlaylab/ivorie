// What search engines read: one address per page, sitemap.xml and robots.txt. postbuild.ts writes them.
import { SITE } from './plain.ts';

/** Frames, block tabs and template demos repeat content that has a page of its own. */
const HIDDEN = /^(preview|view|demo|not-found)\//;

/** The public address of a prerendered file, or null when it is not for search. */
export function siteUrl(file: string): string | null {
  const path = file.replaceAll('\\', '/');
  if (!/(^|\/)index\.html$/.test(path) || HIDDEN.test(path)) return null;
  return SITE + path.slice(0, -'index.html'.length);
}

export const sitemapXml = (urls: string[]): string =>
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [...urls].sort().map((url) => `  <url><loc>${url}</loc></url>\n`).join('') +
  '</urlset>\n';

export const robotsTxt = (): string => `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`;

const REPO = 'https://github.com/Inlaylab/ivorie';

/** The text of a title or description as the page's HTML carries it. */
export const unescapeHtml = (text: string): string =>
  text.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&');

/** schema.org data for one page. The home page names the site and the library. Others get a trail, and a docs page is also an article. */
export function structuredData(url: string, title: string, description: string): Record<string, unknown>[] {
  const site = { '@type': 'WebSite', name: 'Ivorie', url: SITE };
  if (url === SITE) {
    return [
      { '@context': 'https://schema.org', ...site, description },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareSourceCode',
        name: 'Ivorie',
        description,
        url: SITE,
        codeRepository: REPO,
        programmingLanguage: 'TypeScript',
        runtimePlatform: 'Angular 22',
        license: 'https://opensource.org/license/mit',
      },
    ];
  }
  const name = title.replace(/ · Ivorie$/, '');
  const data: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Ivorie', item: SITE },
        { '@type': 'ListItem', position: 2, name, item: url },
      ],
    },
  ];
  if (markdownUrl(url)) data.push({ '@context': 'https://schema.org', '@type': 'TechArticle', headline: name, description, url, isPartOf: site });
  return data;
}

/** A script tag for the head. A "<" in the text is escaped, so no text can close the tag. */
export const jsonLdTag = (data: object[]): string =>
  `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`;

/** The Markdown copy of a docs page (llms.txt lists the same files), or null for any other page. */
export const markdownUrl = (url: string): string | null => (/\/docs\/[a-z0-9-]+\/$/.test(url) ? url.slice(0, -1) + '.md' : null);

# Search and AI discovery

How search engines, AI tools and agents find and read Ivorie. The build makes everything in the first table. The second table is what you set by hand, once.

## What the build makes

`npm run docs:build` writes these into `dist/docs/browser/`. The code is in `tools/docs/` (`seo.ts`, `postbuild.ts`, `llms.ts`).

| What | Where | Who reads it |
|---|---|---|
| One address per page: `<link rel="canonical">` and `og:url` | every site page | Search engines |
| `sitemap.xml`, with the address of each page | site root | Search engines |
| `robots.txt`: all crawlers may read everything, and it points to the sitemap | site root | Search engines, AI crawlers |
| schema.org data (JSON-LD): `WebSite` and `SoftwareSourceCode` on the home page, `BreadcrumbList` on every page, `TechArticle` on every docs page | page head | Search engines, AI answers |
| Share tags: `og:*` and `twitter:*` with the page's own title and text | page head | Link previews |
| A Markdown copy of each docs page, `/docs/<name>.md`, and `<link rel="alternate" type="text/markdown">` to it | docs pages | AI tools |
| `llms.txt`: the page list with one line each. `llms-full.txt`: every page in one file | site root | AI tools |
| RSS feed of the changelog, `changelog.xml` | site root | Feed readers, crawlers |
| MCP server: `npx -y ivorie@latest mcp` | npm package `ivorie` | AI coding tools |

Frames, block tabs, template demos and the 404 page are left out of the sitemap and have no canonical link, because each repeats a page that has its own address.

The site is prerendered, so a crawler gets the full text without running JavaScript. Keep it that way: a page that renders only in the browser is invisible to most AI crawlers.

## What you set by hand

| Where | What |
|---|---|
| Google Search Console | Add `https://ivorie.inlaylab.dev/` as a property, verify it with a DNS record at Cloudflare, submit `sitemap.xml`. |
| Bing Webmaster Tools | Import the site from Search Console, then submit the sitemap. Some other search tools use Bing's index. |
| GitHub, repository settings | Set the website to `https://ivorie.inlaylab.dev/`. Keep the description the same as the npm one. Topics (up to 20): `angular`, `angular-components`, `component-library`, `ui-library`, `design-system`, `shadcn`, `shadcn-ui`, `tailwindcss`, `signals`, `zoneless`, `ssr`, `typescript`, `mcp`. |
| npm | Nothing to do. `description`, `keywords` and `homepage` come from the two `package.json` files. |

## Check it

After a deploy:

- `curl -s https://ivorie.inlaylab.dev/docs/button/ | grep -o 'rel="canonical"[^>]*'` prints the canonical link.
- `curl -s https://ivorie.inlaylab.dev/docs/button.md | head` prints the Markdown copy.
- Paste a page address into the [Rich Results Test](https://search.google.com/test/rich-results) or the [Schema Markup Validator](https://validator.schema.org/). Both should list the structured data with no errors.
- In Search Console, "Pages" shows which addresses Google has indexed. New sites take days to weeks.

`npm run docs:build -- --verify` already fails when the sitemap, `llms.txt`, the structured data on the home page and on `docs/button/`, or the Markdown link are missing.

## Rules

- A new page type that should be found needs no extra step. A page under `docs/` gets all of the above. Anything else gets a canonical link and a breadcrumb.
- Titles are `<Page> · Ivorie` and descriptions are one sentence, set in the page's front matter.
- Say what the thing is and does, in plain words. Pages written for a keyword rank worse and read worse.

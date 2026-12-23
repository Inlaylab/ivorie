// llms.txt for the docs site (llmstxt.org): what Ivorie is, how to import it, and a link to every page as Markdown.
// llms-full.txt: the same intro and every page in one file, for tools that read one URL.
import { SITE, type PlainPage } from './plain.ts';

const SECTIONS = [
  ['Guides', 'guide'],
  ['Components', 'component'],
  ['Charts', 'charts'],
] as const;

const INTRO = [
  '# Ivorie',
  "> Angular 22 components with shadcn/ui's behavior, and themes of their own. Use the npm package or copy the source into your app.",
  "- npm package: `import { IvButton } from '@inlaylab/ivorie/button'`.\n" +
    '- Copied source (an app with `components.json`): add with `npx ivorie add button`, import from `<path>/button/public-api`. `components.json` holds the path and the selector prefix.\n' +
    '- MCP server: `npx -y ivorie@latest mcp`, started in the app folder.',
];

/** Pages that are out, guides first, then components, then charts. */
const ordered = (pages: PlainPage[]) => SECTIONS.flatMap(([, section]) => pages.filter((p) => p.section === section && !p.soon));

export function llmsFullTxt(pages: PlainPage[]): string {
  return [...INTRO, ...ordered(pages).map((p) => p.md.trim())].join('\n\n') + '\n';
}

export function llmsTxt(pages: PlainPage[], blocks: { name: string; title: string; description: string }[]): string {
  const sections = SECTIONS.map(([title, section]) => {
    const links = pages.filter((p) => p.section === section && !p.soon).map((p) => `- [${p.title}](${SITE}docs/${p.slug}.md): ${p.description}`);
    return `## ${title}\n\n${links.join('\n')}`;
  });
  const blockLinks = blocks.map((b) => `- [${b.title} (${b.name})](${SITE}r/r/${b.name}.json): ${b.description}`);
  return (
    [
      ...INTRO,
      `Every page in one file: ${SITE}llms-full.txt`,
      ...sections,
      `## Blocks\n\n${blockLinks.join('\n')}`,
    ].join('\n\n') + '\n'
  );
}

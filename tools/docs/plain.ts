// Docs pages as plain Markdown for AI tools: no frontmatter, demo code inlined, absolute links.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { DocSection } from '../../apps/docs/src/app/content/types.ts';
import { parseFrontmatter, splitDemos } from './content.ts';

export const SITE = 'https://inlaylab.github.io/ivorie/';
const CONTENT = 'apps/docs/content';
const DEMOS = 'apps/docs/src/app/demos';
const SECTIONS = ['guide', 'component', 'charts'];
const ICON_NOTE = "Demos draw icons with `@ng-icons/lucide`. Use your app's icon library instead.";

export interface PlainPage {
  slug: string;
  title: string;
  description: string;
  section: DocSection;
  soon: boolean;
  md: string;
}

/** Demo sources and paths by name (the file name without its extension). */
export function readDemos(): { demos: Map<string, string>; paths: Map<string, string>; errors: string[] } {
  const demos = new Map<string, string>();
  const paths = new Map<string, string>();
  const errors: string[] = [];
  const files = (existsSync(DEMOS) ? readdirSync(DEMOS, { recursive: true, encoding: 'utf8' }) : [])
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'))
    .map((f) => f.replaceAll('\\', '/'))
    .sort();
  for (const file of files) {
    const name = basename(file, '.ts');
    if (paths.has(name)) {
      errors.push(`duplicate demo "${name}": ${paths.get(name)} and ${file}`);
      continue;
    }
    paths.set(name, file);
    demos.set(name, readFileSync(join(DEMOS, file), 'utf8').replaceAll('\r\n', '\n'));
  }
  return { demos, paths, errors };
}

/** `[a](docs/cli#add)` → the page's .md URL; other site links → absolute. Fenced code stays. */
function absoluteLinks(md: string): string {
  let fence = '';
  return md
    .split('\n')
    .map((line) => {
      const f = /^(```|~~~)/.exec(line.trim())?.[1];
      if (f) fence = fence ? (f === fence ? '' : fence) : f;
      if (f || fence) return line;
      return line.replace(/\]\((?!https?:|#|mailto:)([^)#\s]+)(#[^)\s]*)?\)/g, (_m, path: string, hash = '') =>
        `](${SITE}${path}${path.startsWith('docs/') ? '.md' : ''}${hash})`,
      );
    })
    .join('\n');
}

export function plainPage(slug: string, md: string, demos: Map<string, string>): PlainPage {
  const { data, body } = parseFrontmatter(md, `${slug}.md`);
  const used: string[] = [];
  const code = (name: string) => {
    const source = demos.get(name);
    if (source === undefined) throw new Error(`unknown demo "${name}" in ${slug}.md`);
    used.push(source);
    // Longer than any backtick run in the source, so the source cannot close it.
    const fence = '`'.repeat(Math.max(3, ...(source.match(/`+/g) ?? []).map((r) => r.length + 1)));
    return `${fence}ts\n${source.trimEnd()}\n${fence}`;
  };
  const head = [`# ${data.title}`, `> ${data.description}`];
  if (data.entry) head.push(`Import: \`${data.entry}\``, `Add to your app: \`npx ivorie add ${slug}\``);
  const main = data.section === 'component' ? [`## Example\n\n${code(slug)}`] : [];
  const parts = splitDemos(body).map((p) => (p.kind === 'demo' ? code(p.name) : absoluteLinks(p.md).trim()));
  const note = used.some((s) => s.includes("'@ng-icons/lucide'")) ? [ICON_NOTE] : [];
  return {
    slug,
    title: data.title,
    description: data.description,
    section: data.section,
    soon: data.soon === true,
    md: [...head, ...note, ...main, ...parts].join('\n\n') + '\n',
  };
}

/** Every docs page: guides by order, then components and charts A–Z. */
export function plainPages(demos = readDemos().demos): PlainPage[] {
  return readdirSync(CONTENT)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => {
      const md = readFileSync(join(CONTENT, f), 'utf8').replaceAll('\r\n', '\n');
      return { page: plainPage(basename(f, '.md'), md, demos), order: parseFrontmatter(md, f).data.order ?? 0 };
    })
    .sort(
      (a, b) =>
        SECTIONS.indexOf(a.page.section) - SECTIONS.indexOf(b.page.section) ||
        a.order - b.order ||
        a.page.title.localeCompare(b.page.title),
    )
    .map(({ page }) => page);
}

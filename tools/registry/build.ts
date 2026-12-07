// Builds the shadcn-format registry from the library sources.
// Usage: node tools/registry/build.ts [--out dist/registry]
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from '../docs/content.ts';
import { plainPages } from '../docs/plain.ts';
import { parseTheme } from '../../projects/cli/src/theme.ts';
import { DIALS, RADII, SHARED_DIALS, type DialKey } from '../../projects/cli/src/preset.ts';
import { THEME_INFO, THEMES } from './themes.ts';
import { blockMeta, collectDeps, collectDevDeps, listBlocks, listEntries, registryDeps, rewriteImports, type Entry } from './items.ts';
import { themeNames } from '../styles/hooks.ts';

const ITEM_SCHEMA = 'https://ui.shadcn.com/schema/registry-item.json';
const REGISTRY_SCHEMA = 'https://ui.shadcn.com/schema/registry.json';
const STYLES_DIR = 'projects/ui/styles';
const OWN_STYLES_DIR = 'tools/styles/own';
/** Still built and resolved, hidden from pickers, removed in 2.0. */
export const LEGACY_THEMES = Object.keys(THEME_INFO).filter((t) => THEME_INFO[t].group === 'legacy');
// Var maps from shadcn/ui (MIT) apps/v4/registry/themes.ts, keys as --name.
const BASE_COLORS_DIR = 'tools/registry/base-colors';
const ACCENT_COLORS_DIR = 'tools/registry/accent-colors';
// From shadcn/ui (MIT) apps/v4/lib/font-definitions.ts. Each font is a @fontsource-variable package.
const FONTS: { name: string; title: string; type: string; family: string; import: string; dependency: string }[] = JSON.parse(
  readFileSync('tools/registry/fonts.json', 'utf8'),
);

type Kind = 'component' | 'lib' | 'theme' | 'base-color' | 'theme-base' | 'font' | 'block' | 'accent';
interface File {
  path: string;
  type: 'registry:file';
  target: string;
  content: string;
}
interface Item {
  $schema: string;
  name: string;
  type: 'registry:item' | 'registry:theme' | 'registry:font';
  title: string;
  description: string;
  dependencies?: string[];
  devDependencies?: string[];
  registryDependencies?: string[];
  files?: File[];
  cssVars?: { light: Record<string, string>; dark: Record<string, string> };
  font?: { family: string; provider: 'google'; variable: '--font-sans'; subsets: string[]; import: string; dependency: string };
  meta: { ivorie: { kind: Kind; category?: string; tags?: string[] } };
}

const file = (path: string, content: string): File => ({
  path,
  type: 'registry:file',
  target: `src/app/${path}`,
  content,
});

function docsMeta(name: string): { title: string; description: string } {
  const lib = /^icons-(.+)$/.exec(name)?.[1];
  if (lib) return { title: `Icons ${lib}`, description: `The component icons drawn with ${lib}.` };
  const md = `apps/docs/content/${name}.md`;
  if (!existsSync(md)) return { title: 'Core', description: 'cn, ids, positions and the Ivorie config.' };
  const { data } = parseFrontmatter(readFileSync(md, 'utf8'), md);
  return { title: data.title, description: data.description };
}

/** Recursively sorted keys, so output is deterministic. */
function stable(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, stable((value as Record<string, unknown>)[k])]),
    );
  }
  return value;
}

const json = (v: unknown) => JSON.stringify(stable(v), null, 2) + '\n';

export function buildItems(): Item[] {
  const items: Item[] = listEntries().map((e) => {
    const deps = collectDeps(e);
    const devDeps = collectDevDeps(e);
    const reg = registryDeps(e);
    return {
      $schema: ITEM_SCHEMA,
      name: e.name,
      type: 'registry:item',
      ...docsMeta(e.name),
      ...(deps.length && { dependencies: deps }),
      ...(devDeps.length && { devDependencies: devDeps }),
      ...(reg.length && { registryDependencies: reg }),
      files: e.files.map((f) => file(`ui/${e.name}/${f.name}`, rewriteImports(f.content))),
      meta: { ivorie: { kind: e.name === 'core' || e.name.startsWith('icons-') ? 'lib' : 'component' } },
    };
  });

  // A block also lists the npm deps (and their @types) of the components it reaches (chart → d3), so its item names every package it needs.
  const entries = new Map(listEntries().map((e) => [e.name, e]));
  const reached = (names: string[], seen = new Set<string>()): Entry[] =>
    names
      .filter((n) => entries.has(n) && !seen.has(n) && seen.add(n))
      .flatMap((n) => [entries.get(n)!, ...reached(registryDeps(entries.get(n)!), seen)]);

  // Blocks keep their @inlaylab/ivorie imports: add rewrites them per file, to the app's copied components.
  for (const b of listBlocks()) {
    const { category, tags, ...about } = blockMeta(b);
    const all = [b, ...reached(registryDeps(b))];
    const deps = [...new Set(all.flatMap(collectDeps))].sort();
    const devDeps = [...new Set(all.flatMap(collectDevDeps))].sort();
    items.push({
      $schema: ITEM_SCHEMA,
      name: b.name,
      type: 'registry:item',
      ...about,
      ...(deps.length && { dependencies: deps }),
      ...(devDeps.length && { devDependencies: devDeps }),
      registryDependencies: registryDeps(b),
      files: b.files.map((f) => file(`blocks/${b.name}/${f.name}`, f.content)),
      meta: { ivorie: { kind: 'block', category, tags } },
    });
  }

  for (const f of themeNames().sort().map((n) => `theme-${n}.css`)) {
    const style = f.slice('theme-'.length, -'.css'.length);
    items.push({
      $schema: ITEM_SCHEMA,
      // Item names keep `style-`: `theme-<color>` already names the base colors.
      name: `style-${style}`,
      type: 'registry:item',
      title: `Theme ${style}`,
      description: `The ${style} theme (cn-* rules).`,
      files: [file(`ui/styles/${f}`, readFileSync(join(STYLES_DIR, f), 'utf8').replace(/\r\n/g, '\n'))],
      meta: { ivorie: { kind: 'theme' } },
    });
  }

  for (const f of readdirSync(BASE_COLORS_DIR).filter((f) => f.endsWith('.json')).sort()) {
    const name = f.slice(0, -'.json'.length);
    const color = JSON.parse(readFileSync(join(BASE_COLORS_DIR, f), 'utf8'));
    items.push({
      $schema: ITEM_SCHEMA,
      name: `theme-${name}`,
      type: 'registry:theme',
      title: `Theme ${name}`,
      description: `The ${name} base color: light and dark CSS variables.`,
      cssVars: { light: color.light, dark: color.dark },
      meta: { ivorie: { kind: 'base-color' } },
    });
  }

  for (const f of readdirSync(ACCENT_COLORS_DIR).filter((f) => f.endsWith('.json')).sort()) {
    const name = f.slice(0, -'.json'.length);
    const color = JSON.parse(readFileSync(join(ACCENT_COLORS_DIR, f), 'utf8'));
    items.push({
      $schema: ITEM_SCHEMA,
      name: `theme-accent-${name}`,
      type: 'registry:theme',
      title: `Accent ${name}`,
      description: `The ${name} accent: primary, secondary, chart and sidebar-primary colors over a base color.`,
      cssVars: { light: color.light, dark: color.dark },
      meta: { ivorie: { kind: 'accent' } },
    });
  }

  for (const f of FONTS) {
    items.push({
      $schema: ITEM_SCHEMA,
      name: `font-${f.name}`,
      type: 'registry:font',
      title: f.title,
      description: `The ${f.title} font (${f.type}).`,
      font: { family: f.family, provider: 'google', variable: '--font-sans', subsets: ['latin'], import: f.import, dependency: f.dependency },
      meta: { ivorie: { kind: 'font' } },
    });
  }

  const theme = parseTheme(readFileSync(join(STYLES_DIR, 'theme.css'), 'utf8'));
  items.push(
    {
      $schema: ITEM_SCHEMA,
      name: 'theme-base',
      type: 'registry:item',
      title: 'Theme base',
      description: 'Tailwind theme mapping, variants and utilities, without color values.',
      files: [file('ui/styles/theme-base.css', theme.base)],
      meta: { ivorie: { kind: 'theme-base' } },
    },
  );
  return items.sort((a, b) => a.name.localeCompare(b.name));
}

/** The dials a theme takes: an own theme's `@dials` line, or the shared dials for a Classic theme. */
export function themeDials(style: string): DialKey[] {
  const own = join(OWN_STYLES_DIR, `${style}.css`);
  if (!existsSync(own)) return [...SHARED_DIALS];
  const dials = /\/\* @dials ([a-z ]+) \*\//.exec(readFileSync(own, 'utf8'))?.[1].split(' ');
  if (!dials) throw new Error(`${own}: no /* @dials … */ line`);
  for (const dial of dials) if (!(dial in DIALS)) throw new Error(`${own}: unknown dial "${dial}"`);
  return dials as DialKey[];
}

export function build(out: string): void {
  const items = buildItems();
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, 'r'), { recursive: true });
  for (const item of items) writeFileSync(join(out, 'r', `${item.name}.json`), json(item));

  // The docs as plain Markdown, for `ivorie mcp`.
  mkdirSync(join(out, 'docs'));
  for (const p of plainPages()) if (!p.soon) writeFileSync(join(out, 'docs', `${p.slug}.md`), p.md);

  const kinds = (k: Kind) => items.filter((i) => i.meta.ivorie.kind === k).map((i) => i.name);
  const version = JSON.parse(readFileSync('projects/ui/package.json', 'utf8')).version;
  const themes = kinds('theme').map((n) => n.slice('style-'.length));
  writeFileSync(
    join(out, 'index.json'),
    json({
      version,
      items: items.map((i) => ({
        name: i.name,
        kind: i.meta.ivorie.kind,
        registryDependencies: i.registryDependencies ?? [],
      })),
      blocks: kinds('block'),
      themes,
      themeDials: Object.fromEntries(themes.map((theme) => [theme, themeDials(theme)])),
      legacyThemes: LEGACY_THEMES,
      baseColors: kinds('base-color').map((n) => n.slice('theme-'.length)),
      accents: kinds('accent').map((n) => n.slice('theme-accent-'.length)),
      fonts: ['system', ...FONTS.map((f) => f.name)],
      radii: Object.keys(RADII),
      // graphite: the 1.5 name of slate, so a 1.5 CLI still finds it. shortcut: alias until 2.0.
      presets: { default: THEMES.slate, ...THEMES, graphite: THEMES.slate },
    }),
  );
  writeFileSync(
    join(out, 'registry.json'),
    json({
      $schema: REGISTRY_SCHEMA,
      name: 'ivorie',
      homepage: 'https://github.com/Inlaylab/ivorie',
      items: items.map(({ $schema: _, files, ...rest }) => ({
        ...rest,
        ...(files && { files: files.map(({ content: _c, ...f }) => f) }),
      })),
    }),
  );
  console.log(`registry: ${items.length} items → ${out}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { values } = parseArgs({ options: { out: { type: 'string', default: 'dist/registry' } } });
  build(values.out!);
}

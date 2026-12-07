// Registry access: the bundled dir or a hosted copy (http/https).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { DialKey, Preset } from './preset.ts';

export type ItemKind = 'component' | 'lib' | 'theme' | 'base-color' | 'theme-base' | 'font' | 'block' | 'accent';

export interface RegistryIndex {
  version: string;
  items: { name: string; kind: ItemKind; registryDependencies: string[] }[];
  /** Theme names (CSS files `theme-<name>.css`). Legacy themes included. */
  themes: string[];
  baseColors: string[];
  /** Accent colors (from 1.5.0; older registries have none). */
  accents?: string[];
  fonts: string[];
  radii: string[];
  presets: Record<string, Preset>;
  /** Dials each theme takes (from 1.6.0; older registries have none). */
  themeDials?: Record<string, DialKey[]>;
  /** Themes that still work but leave in 2.0 (from 1.6.0). */
  legacyThemes?: string[];
}

export interface RegistryFile {
  path: string;
  type: 'registry:file';
  target: string;
  content: string;
}

export interface RegistryItem {
  $schema: string;
  name: string;
  type: 'registry:item' | 'registry:theme' | 'registry:font';
  title: string;
  description: string;
  dependencies?: string[];
  devDependencies?: string[];
  registryDependencies?: string[];
  files?: RegistryFile[];
  cssVars?: { light: Record<string, string>; dark: Record<string, string> };
  font?: { family: string; dependency: string };
  meta: { ivorie: { kind: ItemKind; category?: string; tags?: string[] } };
}

export interface RegistryEntry {
  name: string;
  kind: ItemKind;
  title: string;
  description: string;
  /** Blocks only. */
  category?: string;
  tags?: string[];
}

export interface Registry {
  index(): Promise<RegistryIndex>;
  item(name: string): Promise<RegistryItem>;
  /** The components and blocks. */
  list(): Promise<RegistryEntry[]>;
  /** A docs page as Markdown (from 1.7.0; older registries have none). */
  doc(name: string): Promise<string>;
}

/** The registry has no such file. Other read errors (network, HTTP 500) are plain errors. */
class NotFound extends Error {}

const TIMEOUT_MS = 10_000;

/** The registry shipped next to the compiled CLI (dist/cli/registry/). */
export const bundledRegistry = () => fileURLToPath(new URL('./registry/', import.meta.url));

type LegacyPreset = Omit<Preset, 'theme' | 'accent'> & { style: string; theme?: string };

/**
 * A 1.5 registry (a components.json "registry") lists `styles`, not `themes`, and keeps its named presets in
 * the share-code shape: `style` is the theme, `theme` the accent, chartColor 'theme' means 'accent'.
 */
export function upgradeIndex(raw: RegistryIndex & { styles?: string[] }): RegistryIndex {
  const { styles, ...rest } = raw;
  const preset = (p: Preset | LegacyPreset): Preset => {
    if (!('style' in p)) return p;
    const { style, theme, ...other } = p;
    return { ...other, theme: style, accent: theme ?? 'base', chartColor: other.chartColor === 'theme' ? 'accent' : other.chartColor } as Preset;
  };
  return {
    ...rest,
    themes: raw.themes ?? styles ?? [],
    presets: Object.fromEntries(Object.entries(raw.presets ?? {}).map(([n, p]) => [n, preset(p)])),
  };
}

/** A directory path, or an http(s) URL of a hosted copy. */
export function openRegistry(source: string): Registry {
  const remote = /^https?:\/\//.test(source);
  const base = remote ? source.replace(/\/+$/, '') : source;
  const readText = async (rel: string): Promise<string> => {
    if (remote) {
      const url = `${base}/${rel}`;
      let res: Response;
      try {
        res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      } catch (err) {
        throw new Error(`${url}: ${(err as Error).message}`);
      }
      if (res.status === 404) throw new NotFound(`${url}: HTTP 404`);
      if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
      return res.text();
    }
    const file = join(base, rel);
    if (!existsSync(file)) throw new NotFound(`registry file not found: ${file}`);
    return readFileSync(file, 'utf8');
  };
  const read = async (rel: string): Promise<any> => JSON.parse(await readText(rel));
  let index: Promise<RegistryIndex> | undefined;
  const items = new Map<string, Promise<RegistryItem>>();
  return {
    index: () => (index ??= read('index.json').then(upgradeIndex)),
    item: (name) => {
      if (!items.has(name)) items.set(name, read(`r/${name}.json`));
      return items.get(name)!;
    },
    list: async () => {
      const { items } = (await read('registry.json')) as { items: RegistryItem[] };
      return items
        .map((i) => ({ ...i.meta.ivorie, name: i.name, title: i.title, description: i.description }))
        .filter((i) => i.kind === 'component' || i.kind === 'block');
    },
    doc: async (name) => {
      const none = `no docs for "${name}": check the name, or the registry was built before 1.7`;
      if (!/^[a-z0-9-]+$/.test(name)) throw new Error(none);
      return readText(`docs/${name}.md`).catch((err) => {
        throw err instanceof NotFound ? new Error(none) : err;
      });
    },
  };
}

/** The items and all their registry dependencies, dependencies first, each once, `core` first. */
export async function resolveTree(reg: Registry, names: string[]): Promise<RegistryItem[]> {
  const out = new Map<string, RegistryItem>();
  const visiting = new Set<string>();
  const visit = async (name: string): Promise<void> => {
    if (out.has(name) || visiting.has(name)) return;
    visiting.add(name);
    const item = await reg.item(name);
    for (const dep of item.registryDependencies ?? []) await visit(dep);
    out.set(name, item);
  };
  for (const n of names) await visit(n);
  const list = [...out.values()];
  return [...list.filter((i) => i.name === 'core'), ...list.filter((i) => i.name !== 'core')];
}

/** `@scope/pkg@^1.0.0` → `@scope/pkg`. */
export const packageName = (dep: string) => dep.replace(/(?<=.)@[^@/]*$/, '');

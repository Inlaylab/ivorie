// ivorie list: the components and blocks in the registry, with filters.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { CONFIG_FILE, readConfig } from '../config.ts';
import { bundledRegistry, openRegistry, type RegistryEntry } from '../registry.ts';

export interface ListOptions {
  cwd: string;
  registry?: string;
  type?: string;
  category?: string;
  tag?: string;
}

const TYPES = ['component', 'block'];

export async function runList(o: ListOptions): Promise<RegistryEntry[]> {
  // No components.json is fine: list needs no app.
  const config = existsSync(join(o.cwd, CONFIG_FILE)) ? readConfig(o.cwd) : null;
  const all = await openRegistry(o.registry ?? config?.registry ?? bundledRegistry()).list();
  if (o.type && !TYPES.includes(o.type)) throw new Error(`unknown type "${o.type}": ${TYPES.join(', ')}`);
  const categories = [...new Set(all.flatMap((i) => (i.category ? [i.category] : [])))].sort();
  if (o.category && !categories.includes(o.category)) throw new Error(`unknown category "${o.category}": ${categories.join(', ')}`);
  return all.filter(
    (i) => (!o.type || i.kind === o.type) && (!o.category || i.category === o.category) && (!o.tag || i.tags?.includes(o.tag)),
  );
}

/** A section per kind; names in a column, then the block category, then the description. */
export function listLines(items: RegistryEntry[]): string[] {
  if (!items.length) return ['No match.'];
  const pad = Math.max(...items.map((i) => i.name.length)) + 2;
  const catPad = Math.max(0, ...items.map((i) => (i.category ?? '').length)) + 2;
  const sections = [
    { label: 'Components', list: items.filter((i) => i.kind === 'component') },
    { label: 'Blocks', list: items.filter((i) => i.kind === 'block') },
  ].filter((s) => s.list.length);
  return sections.flatMap((s, n) => [
    ...(n ? [''] : []),
    `${s.label} (${s.list.length})`,
    ...s.list.map((i) => `  ${i.name.padEnd(pad)}${i.category ? i.category.padEnd(catPad) : ''}${i.description}`),
  ]);
}

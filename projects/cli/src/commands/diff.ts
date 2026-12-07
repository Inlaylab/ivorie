// ivorie diff [name]: compares the app's copies with the registry, as `add --overwrite` would write them.
import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { readConfig } from '../config.ts';
import { unifiedDiff } from '../line-diff.ts';
import { bundledRegistry, openRegistry } from '../registry.ts';
import { blocksDir, checkNames, copyPlan } from './add.ts';

export interface ItemDiff {
  name: string;
  /** The files that differ. `local` is null when the app has no such file. */
  files: { file: string; local: string | null; registry: string }[];
}

// Git on Windows may check files out with CRLF: that is not an update.
const lf = (text: string) => text.replaceAll('\r\n', '\n');

/** The items that differ from the registry: the named one, or every component and block in the app. */
export async function runDiff(name: string | undefined, o: { cwd: string; registry?: string }): Promise<ItemDiff[]> {
  const config = readConfig(o.cwd);
  const reg = openRegistry(o.registry ?? config.registry ?? bundledRegistry());
  const index = await reg.index();
  if (name) checkNames([name], index);
  // An item is in the app when its folder is.
  const installed = (n: string, kind: string) => existsSync(join(o.cwd, kind === 'block' ? blocksDir(config) : config.path, n));
  const names = index.items
    .filter((i) => (name ? i.name === name : ['component', 'lib', 'block'].includes(i.kind)) && installed(i.name, i.kind))
    .map((i) => i.name);
  if (name && !names.length) throw new Error(`"${name}" is not in this app: add it with "ivorie add ${name}"`);

  const out: ItemDiff[] = [];
  for (const n of names) {
    const files = copyPlan([await reg.item(n)], config, o.cwd).flatMap(({ target, content }) => {
      const local = existsSync(target) ? readFileSync(target, 'utf8') : null;
      if (local !== null && lf(local) === lf(content)) return [];
      return [{ file: relative(o.cwd, target).split('\\').join('/'), local, registry: content }];
    });
    if (files.length) out.push({ name: n, files });
  }
  return out;
}

/** With a name: the unified diff. Without: the items that have updates. */
export function diffOutput(diffs: ItemDiff[], name: string | undefined): string[] {
  if (!diffs.length) return [name ? `${name} is up to date.` : 'Everything is up to date.'];
  if (!name) {
    return [
      'These items differ from the registry:',
      ...diffs.flatMap((d) => [`  ${d.name}`, ...d.files.map((f) => `    ${f.file}`)]),
      '',
      'Run "ivorie diff <name>" to see the changes.',
    ];
  }
  return diffs.flatMap((d) =>
    d.files.map((f) => unifiedDiff(lf(f.local ?? ''), lf(f.registry), f.local === null ? '/dev/null' : `a/${f.file}`, `b/${f.file}`).trimEnd()),
  );
}

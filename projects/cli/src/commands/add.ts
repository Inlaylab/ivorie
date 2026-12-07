// ivorie add <names…>: copies component source (and what it needs) into the app.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative } from 'node:path';
import { readConfig, type ComponentsJson } from '../config.ts';
import { ICON_PACKAGES } from '../icons.ts';
import { installCommand, runInstall } from '../install.ts';
import { createIconMigrator } from './migrate-icons.ts';
import { rewritePrefix } from '../prefix.ts';
import { detectWorkspace } from '../project.ts';
import { bundledRegistry, openRegistry, packageName, resolveTree, type RegistryIndex, type RegistryItem } from '../registry.ts';
import { emptyReport, type CommonOptions, type Report } from './report.ts';

export interface AddOptions extends CommonOptions {
  overwrite?: boolean;
  all?: boolean;
  /** Used by init, before components.json is on disk. */
  config?: ComponentsJson;
  /** false: the caller handles npm deps (init). */
  deps?: boolean;
}

function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[a.length][b.length];
}

export function checkNames(names: string[], index: RegistryIndex): void {
  const copyable = index.items.filter((i) => i.kind === 'component' || i.kind === 'lib' || i.kind === 'block');
  for (const name of names) {
    const item = index.items.find((i) => i.name === name);
    if (item && copyable.includes(item)) continue;
    if (item) throw new Error(`"${name}" is not a component — themes come from "ivorie init"`);
    const near = copyable.map((i) => i.name).filter((n) => distance(n, name) <= 2);
    throw new Error(`unknown component "${name}"${near.length ? ` — did you mean "${near.join('", "')}"?` : ''}`);
  }
}

/** Writes one file unless it would overwrite a changed user file. Reports paths relative to cwd. */
export function writeFile(r: Report, cwd: string, file: string, content: string, o: { overwrite?: boolean; dryRun?: boolean }) {
  const rel = relative(cwd, file).split('\\').join('/');
  if (existsSync(file)) {
    const current = readFileSync(file, 'utf8');
    if (current === content) return void r.unchanged.push(rel);
    if (!o.overwrite) return void r.skipped.push({ file: rel, reason: 'modified (use --overwrite)' });
  }
  r.written.push(rel);
  if (o.dryRun) return;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

/** Changes a user's file. A file that is not UTF-8 is left alone: writing it back would damage it. */
export function editFile(r: Report, o: CommonOptions, file: string, change: (text: string) => string): void {
  const full = join(o.cwd, file);
  const raw = existsSync(full) ? readFileSync(full) : Buffer.alloc(0);
  const text = raw.toString('utf8');
  if (!Buffer.from(text).equals(raw)) return void r.notes.push(`${file} is not UTF-8: not updated`);
  const next = change(text);
  if (next === text) return void r.unchanged.push(file);
  r.written.push(file);
  if (!o.dryRun) writeFileSync(full, next);
}

/** `@inlaylab/ivorie/x` → the relative path from this block or template file to the app's copy of x. */
export function blockImports(content: string, file: string, uiDir: string): string {
  return content.replace(/'@inlaylab\/ivorie\/(?:extras\/)?([a-z-]+)'/g, (_m, name: string) => {
    const rel = relative(dirname(file), join(uiDir, name, 'public-api')).split('\\').join('/');
    return `'${rel.startsWith('.') ? rel : `./${rel}`}'`;
  });
}

// Parts whose colors live only in the theme CSS (tools/styles/parts.css): each needs this rule.
const THEMED_PARTS: Record<string, string> = {
  meter: '.cn-meter-tick',
  gauge: '.cn-gauge-segment',
  tracker: '.cn-tracker-bar',
  'bar-list': '.cn-bar-list-bar',
};

/** A theme file from before these parts (a 1.5 app) has no rules for them, so they show transparent. Notes it. */
function checkThemedParts(names: string[], cwd: string, config: ComponentsJson, report: Report): void {
  const parts = names.filter((n) => n in THEMED_PARTS);
  if (!parts.length) return;
  const apply = `run \`npx ivorie apply ${config.theme}\``;
  const dir = join(cwd, config.path, 'styles');
  const file = [`theme-${config.theme}.css`, `style-${config.theme}.css`].find((f) => existsSync(join(dir, f)));
  if (!file) return void report.notes.push(`no theme file for ${config.theme} in ${config.path}/styles: ${apply} to style ${parts.join(', ')}`);
  const css = readFileSync(join(dir, file), 'utf8');
  const missing = parts.filter((p) => !css.includes(THEMED_PARTS[p]));
  if (missing.length) report.notes.push(`styles/${file} has no rules for ${missing.join(', ')}: ${apply} first`);
}

/**
 * Where each file of these items goes in the app, and the content add writes there: imports, icons and prefix
 * in the app's terms. Throws before anything is written if a registry path leaves the app's folders.
 */
export function copyPlan(items: RegistryItem[], config: ComponentsJson, cwd: string): { item: string; target: string; content: string }[] {
  const blocksPath = blocksDir(config);
  const icons = config.iconLibrary !== 'lucide' ? createIconMigrator('lucide', config.iconLibrary) : null;
  // Every target first: a registry is someone else's data, and its paths must stay in the app's folders.
  const targets = items.flatMap((item) => {
    const block = item.meta?.ivorie.kind === 'block';
    const base = join(cwd, block ? blocksPath : config.path);
    return (item.files ?? []).map((f) => {
      const target = join(base, f.path.replace(block ? /^blocks\// : /^ui\//, ''));
      if (relative(base, target).startsWith('..')) throw new Error(`${item.name}: ${f.path} is outside ${block ? blocksPath : config.path}`);
      return { item: item.name, f, block, target };
    });
  });
  return targets.map(({ item, f, block, target }) => {
    let content = f.content;
    if (block) {
      content = blockImports(content, target, join(cwd, config.path));
      if (icons) content = icons(content);
    }
    return { item, target, content: rewritePrefix(content, config.prefix) };
  });
}

/** Where blocks go. Default: next to `path`. */
export const blocksDir = (config: ComponentsJson) => config.blocksPath ?? posix.join(posix.dirname(config.path), 'blocks');

export async function runAdd(names: string[], o: AddOptions, report: Report = emptyReport()): Promise<Report> {
  const config = o.config ?? readConfig(o.cwd);
  const reg = openRegistry(o.registry ?? config.registry ?? bundledRegistry());
  const index = await reg.index();
  const wanted = o.all ? index.items.filter((i) => i.kind === 'component').map((i) => i.name) : names;
  if (!wanted.length) throw new Error('name at least one component, e.g. "ivorie add button", or use --all');
  checkNames(wanted, index);
  // Before any file is written, so a refused workspace stays as it was.
  const workspace = o.deps === false ? null : detectWorkspace(o.cwd);

  const items = await resolveTree(reg, wanted);
  for (const { target, content } of copyPlan(items, config, o.cwd)) writeFile(report, o.cwd, target, content, o);

  checkThemedParts(items.map((i) => i.name), o.cwd, config, report);

  if (!workspace) return report;
  // Blocks draw icons with @ng-icons/lucide; another library swaps in its package.
  const iconPkg = ICON_PACKAGES[config.iconLibrary].split('/').slice(0, 2).join('/');
  const missing = (deps: string[]) => [...new Set(deps)].filter((d) => !workspace.deps.has(packageName(d))).sort();
  const deps = missing(items.flatMap((i) => i.dependencies ?? []).map((d) => d.replace(/^@ng-icons\/lucide@/, `${iconPkg}@`)));
  // Types for untyped packages (d3), so copied files compile in a strict app.
  const devDeps = missing(items.flatMap((i) => i.devDependencies ?? []));
  for (const [list, dev] of [
    [deps, false],
    [devDeps, true],
  ] as const) {
    if (!list.length) continue;
    if (o.skipInstall || o.dryRun) report.notes.push(installCommand(workspace.pm, list, dev).join(' '));
    else {
      await runInstall(workspace, list, dev);
      report.installed.push(...list);
    }
  }
  return report;
}

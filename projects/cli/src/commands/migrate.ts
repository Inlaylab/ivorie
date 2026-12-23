// ivorie migrate [paths…]: updates an app written for Ivorie 1.x, or for the old ui-* components.
// 2.0: components.json keys, theme names (imports, classes, the theme file) and the carousel gutter.
// ui-*: the rename map (symbols + selectors), import paths, and <iv-button> into <button ivButton>.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG_FILE, validateConfig, type ComponentsJson } from '../config.ts';
import { FILL_PRESET, RETIRED_THEMES, decodePreset, encodePreset, type Preset } from '../preset.ts';
import { bundledRegistry, openRegistry } from '../registry.ts';
import { writeFile } from './add.ts';
import { emptyReport, type Report } from './report.ts';

export interface MigrateOptions {
  cwd: string;
  dryRun?: boolean;
  renameMap?: string;
  registry?: string;
}

interface RenameMap {
  files: [string, string][];
  symbols: [string, string][];
  selectors: [string, string][];
}

const SKIP = new Set(['node_modules', 'dist', '.angular', '.git']);
const bundledMap = () => fileURLToPath(new URL('../migrate/rename-map.json', import.meta.url));

/** Patterns migrate cannot fix safely, from the BREAKING commits. */
const MANUAL: [RegExp, string][] = [
  [/\.setActive\(/, 'IvTabs.setActive → select'],
  [/\b\w*[tT]rigger\w*\.isActive\b(?!\s*\()/, 'IvTabsTrigger.isActive is a signal → isActive()'],
  [/\bsidebar\w*\.(open|openMobile|isMobile|state)\b(?!\s*\()/i, 'IvSidebarService state is a signal → read it with ()'],
];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function files(dir: string, types = /\.(ts|html)$/): string[] {
  if (!existsSync(dir)) return [];
  if (statSync(dir).isFile()) return types.test(dir) ? [dir] : [];
  return readdirSync(dir)
    .filter((n) => !SKIP.has(n))
    .sort()
    .flatMap((n) => files(join(dir, n), types));
}

// Every theme name 1.x shipped. Theme files with these names are copies of Ivorie's, never rewritten.
const THEMES_1X = ['slate', 'glass', 'bento', 'midnight', 'clay', 'mono', 'tint', 'nova', 'luma', 'mira', 'sera', ...Object.keys(RETIRED_THEMES)];
const THEME_FILE = new RegExp(`(^|/)(theme|style)-(${THEMES_1X.join('|')})\\.css$`);
// `style-<name>` (any theme) and `theme-<retired>`, as a class or inside an import path.
const OLD_THEME = new RegExp(`(?<![\\w-])(?:style-(${THEMES_1X.join('|')})|theme-(${Object.keys(RETIRED_THEMES).join('|')}))(?![\\w-])`, 'g');

const renameThemes = (text: string): string =>
  text.replace(OLD_THEME, (_m, styled?: string, themed?: string) => {
    const name = (styled ?? themed)!;
    return `theme-${RETIRED_THEMES[name] ?? name}`;
  });

/** The gutter moved from before each slide to after it: -ml / pl become -mr / pr, and -mt / pt become -mb / pb when vertical. */
function moveGutter(text: string, prefix: string, rel: string): string {
  // The app's own copy of the carousel: its defaults move with the templates.
  if (/(^|\/)carousel\/carousel\.ts$/.test(rel)) {
    return text.replace(/'(-m|p)([lt])-4(?=[' ])/g, (_m, box: string, side: string) => `'${box}${side === 'l' ? 'r' : 'b'}-4`);
  }
  const move = (html: string, from: string, to: string) => {
    const tag = (part: string) => new RegExp(`<${prefix}-carousel-${part}(?![\\w-])[^>]*>`, 'g');
    return html
      .replace(tag('content'), (t) => t.replace(new RegExp(`(?<!\\w)-m${from}-(?=[\\d[(])`, 'g'), `-m${to}-`))
      .replace(tag('item'), (t) => t.replace(new RegExp(`(?<![\\w-])p${from}-(?=[\\d[(])`, 'g'), `p${to}-`));
  };
  const carousel = new RegExp(`<${prefix}-carousel(?![\\w-])[^>]*>[\\s\\S]*?</${prefix}-carousel>`, 'g');
  const vertical = text.replace(carousel, (c) => (/^<[^>]*vertical/.test(c) ? move(c, 't', 'b') : c));
  return move(vertical, 'l', 'r');
}

/** Inputs renamed in 2.0: element (without prefix), old name, new name. */
const RENAMED_INPUTS: [string, string, string][] = [['select-picker', 'ariaLabel', 'aria-label']];

function renameInputs(text: string, prefix: string, rel: string): string {
  let out = text;
  for (const [el, from, to] of RENAMED_INPUTS) {
    // The app's own copy of the part takes the new public name.
    if (rel.endsWith(`${el}/${el}.ts`)) out = out.replace(new RegExp(`\\b${from} = input\\(('')\\)`), `${from} = input($1, { alias: '${to}' })`);
    out = out.replace(new RegExp(`<${prefix}-${el}(?![\\w-])[^>]*>`, 'g'), (tag) => tag.replace(new RegExp(`(?<=[\\s[])${from}(?=[\\]=])`, 'g'), to));
  }
  return out;
}

/** components.json in today's names. 1.5 said `style` (theme) and `theme` (accent). */
function upgradeConfig(value: Record<string, unknown>): Record<string, unknown> {
  let next = value;
  if (value['style'] !== undefined) {
    const { style, theme, ...rest } = value;
    next = {
      ...rest,
      theme: style,
      ...(theme !== undefined && theme !== 'base' && { accent: theme }),
      ...(rest['chartColor'] !== undefined && { chartColor: rest['chartColor'] === 'theme' ? 'accent' : rest['chartColor'] }),
    };
    if (next['chartColor'] === 'accent') delete next['chartColor'];
  }
  const name = next['theme'] as string;
  return RETIRED_THEMES[name] ? { ...next, theme: RETIRED_THEMES[name] } : next;
}

/** rhea was compact; its replacement is not. The saved look keeps compact for the next `apply`. */
function compactLook(c: ComponentsJson): string {
  const saved: Partial<Preset> = c.preset ? decodePreset(c.preset) : {};
  return encodePreset({
    ...FILL_PRESET,
    ...saved,
    theme: c.theme,
    baseColor: c.tailwind.baseColor,
    font: c.font,
    fontHeading: c.fontHeading ?? 'inherit',
    fontMono: c.fontMono ?? 'system',
    radius: c.radius,
    iconLibrary: c.iconLibrary,
    accent: c.accent ?? 'base',
    chartColor: c.chartColor ?? 'accent',
    menuAccent: c.menuAccent ?? 'subtle',
    density: 'compact',
  });
}

const COMPACT = ':root {\n  --spacing: 0.2rem;\n}\n';

/** The config half of 2.0: new keys and names, and the theme file the new name needs. */
async function migrateApp(o: MigrateOptions, report: Report): Promise<ComponentsJson | undefined> {
  const file = join(o.cwd, CONFIG_FILE);
  if (!existsSync(file)) return;
  const raw = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) as Record<string, unknown>;
  const was = (raw['style'] ?? raw['theme']) as string;
  const config = validateConfig(upgradeConfig(raw));
  const styles = `${config.path}/styles`;
  const save = (rel: string, content: string) => writeFile(report, o.cwd, join(o.cwd, rel), content, { overwrite: true, dryRun: o.dryRun });

  if (was === 'rhea') config.preset = compactLook(config);
  if (raw['style'] !== undefined || was !== config.theme) save(CONFIG_FILE, JSON.stringify(config, null, 2) + '\n');

  // A new name needs its file. An existing one may hold the user's edits: leave it.
  const themeFile = `${styles}/theme-${config.theme}.css`;
  // A replacement such as frame never shipped in 1.x: a renamed theme needs its file too.
  if (!existsSync(join(o.cwd, themeFile)) && (THEMES_1X.includes(config.theme) || was !== config.theme)) {
    const item = await openRegistry(o.registry ?? config.registry ?? bundledRegistry()).item(`style-${config.theme}`);
    save(themeFile, item.files![0].content);
  }
  for (const old of [`style-${was}.css`, `theme-${was}.css`]) {
    const rel = `${styles}/${old}`;
    if (rel !== themeFile && existsSync(join(o.cwd, rel))) report.notes.push(`${rel} is no longer used: move your edits to ${themeFile}, then delete it`);
  }

  if (was === 'rhea') {
    const theme = `${styles}/theme.css`;
    const css = existsSync(join(o.cwd, theme)) ? readFileSync(join(o.cwd, theme), 'utf8') : '';
    if (css && !css.includes('--spacing: 0.2rem')) save(theme, `${css}\n${COMPACT}`);
  }
  return config;
}

export function createMigrator(map: RenameMap) {
  const entries = new Set(map.files.map(([from]) => /\/ui-([a-z-]+)\//.exec(from)?.[1]).filter(Boolean));
  const longestFirst = (list: [string, string][]) => [...list].sort((a, b) => b[0].length - a[0].length);
  const symbols = longestFirst(map.symbols).map(([from, to]) => [new RegExp(`\\b${escape(from)}\\b`, 'g'), to] as const);
  const selectors = longestFirst(map.selectors).map(
    ([from, to]) => [new RegExp(`(?<![\\w-])${escape(from)}(?![\\w-])`, 'g'), to] as const,
  );

  /** `…/ui-card/ui-card.component` → `@inlaylab/ivorie/card` for known entries. */
  const rewritePath = (spec: string) => {
    const parts = spec.split('/');
    const i = parts.findIndex((p, idx) => idx > 0 && p.startsWith('ui-') && entries.has(p.slice(3)));
    if (i < 0) return spec;
    const name = parts[i].slice(3);
    return `@inlaylab/ivorie/${name === 'select-picker' ? 'extras/select-picker' : name}`;
  };

  return (text: string): string => {
    let out = text.replace(/(\bfrom\s+|\bimport\s*\(\s*)(['"])([^'"]+)\2/g, (_m, pre, q, spec) => `${pre}${q}${rewritePath(spec)}${q}`);
    for (const [re, to] of symbols) out = out.replace(re, to);
    for (const [re, to] of selectors) out = out.replace(re, to);
    // The button is an attribute directive now.
    return out
      .replace(/<iv-button(\s[^>]*?)?\s*\/>/g, (_m, attrs = '') => `<button ivButton${attrs}></button>`)
      .replace(/<iv-button(?=[\s>])/g, '<button ivButton')
      .replace(/<\/iv-button>/g, '</button>');
  };
}

export async function runMigrate(paths: string[], o: MigrateOptions): Promise<Report> {
  const report = emptyReport();
  const map: RenameMap = JSON.parse(readFileSync(o.renameMap ?? bundledMap(), 'utf8'));
  const migrate = createMigrator(map);
  const prefix = (await migrateApp(o, report))?.prefix ?? 'iv';
  const types = /\.(ts|html|css|scss)$|(^|[\\/])angular\.json$/;
  const roots = paths.length ? paths : ['src', 'angular.json'];
  for (const file of [...new Set(roots.flatMap((p) => files(join(o.cwd, p), types)))]) {
    const rel = relative(o.cwd, file).split('\\').join('/');
    if (THEME_FILE.test(rel)) continue;
    const text = readFileSync(file, 'utf8');
    const code = /\.(ts|html)$/.test(rel);
    const themed = renameThemes(text);
    const next = code ? renameInputs(moveGutter(migrate(themed), prefix, rel), prefix, rel) : themed;
    if (code) {
      next.split('\n').forEach((line, i) => {
        for (const [re, note] of MANUAL) if (re.test(line)) report.notes.push(`${rel}:${i + 1} ${note}`);
      });
    }
    if (next === text) continue;
    report.written.push(rel);
    if (!o.dryRun) writeFileSync(file, next);
  }
  return report;
}

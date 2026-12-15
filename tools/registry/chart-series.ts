// Writes --chart-series-1..5 into every base and accent color, light and dark.
// Series 1 is the color itself, moved just far enough in lightness to reach 3:1 on every page it can sit on.
// Series 2 to 5 are picked from an sRGB grid: 3:1 on those pages, and as far as possible from each other in
// OKLab, in normal vision and under deutan and protan simulation (Viénot 1999). contrast.test.ts checks the result.
// Usage: node tools/registry/chart-series.ts
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { contrast, mix, oklch, type Rgb } from '../styles/color.ts';

type Mode = 'light' | 'dark';
type Vars = Record<string, string>;
type Color = Record<Mode, Vars>;
const BASES = 'tools/registry/base-colors';
const ACCENTS = 'tools/registry/accent-colors';
const MIN_CONTRAST = 3.15;

const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const CVD: Record<string, number[][]> = {
  deutan: [[0.29275, 0.70725, 0], [0.29275, 0.70725, 0], [-0.02234, 0.02234, 1]],
  protan: [[0.11238, 0.88762, 0], [0.11238, 0.88762, 0], [0.00401, -0.00401, 1]],
};
function lab(rgb: Rgb, view: string): number[] {
  let c = rgb.map(lin);
  if (CVD[view]) c = CVD[view].map((r) => Math.max(0, r[0] * c[0] + r[1] * c[1] + r[2] * c[2]));
  const [r, g, b] = c;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const VIEWS = ['normal', 'deutan', 'protan'];
const distance = (a: number[][], b: number[][]) => Math.min(...VIEWS.map((_, k) => Math.hypot(a[k][0] - b[k][0], a[k][1] - b[k][1], a[k][2] - b[k][2])));

function inGamut(L: number, C: number, H: number): boolean {
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return rgb.every((v) => v >= -0.001 && v <= 1.001);
}

const parse = (css: string) => /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(css)!.slice(1).map(Number) as [number, number, number];
const fmt = (L: number, C: number, H: number) => `oklch(${+L.toFixed(3)} ${+C.toFixed(3)} ${+H.toFixed(1)})`;

/** The pages a series color can sit on: the background and the own themes' tinted pages (tools/styles/own). */
function pages(base: Vars, primary: string, mode: Mode): Rgb[] {
  const bg = base['--background'], fg = base['--foreground'];
  if (mode === 'dark') return [oklch(bg), mix(primary, bg, 0.04)];
  return [oklch(bg), mix(fg, base['--muted'], 0.04), mix(fg, bg, 0.06), mix(primary, bg, 0.05)];
}

const passes = (rgb: Rgb, on: Rgb[]) => on.every((p) => contrast(rgb, p) >= MIN_CONTRAST);

/** The color at its own hue and chroma, moved in lightness (and chroma, to stay in gamut) to 3:1. */
function anchor(css: string, on: Rgb[], mode: Mode): string {
  const [L0, C0, H] = parse(css);
  const step = mode === 'light' ? -0.01 : 0.01;
  for (let C = Math.min(C0, 0.2); C >= 0; C -= 0.01) {
    for (let L = L0; L > 0.2 && L < 0.97; L += step) {
      if (inGamut(L, C, H) && passes(oklch(fmt(L, C, H)), on)) return fmt(L, C, H);
    }
  }
  throw new Error(`no 3:1 anchor for ${css}`);
}

function series(first: string, on: Rgb[], mode: Mode): string[] {
  // Light keeps to clear mid-tones: the darkest, greyest corner of the grid is far from everything, so the
  // spread picked it, and the light series came out brown and olive.
  const [lo, hi] = mode === 'light' ? [0.48, 0.66] : [0.66, 0.88];
  const [cMin, cMax] = mode === 'light' ? [0.14, 0.24] : [0.1, 0.2];
  const grid: string[] = [];
  for (let L = lo; L <= hi + 1e-9; L += 0.02)
    for (let C = cMin; C <= cMax + 1e-9; C += 0.02)
      for (let H = 0; H < 360; H += 10) if (inGamut(L, C, H) && passes(oklch(fmt(L, C, H)), on)) grid.push(fmt(L, C, H));
  const labs = new Map([first, ...grid].map((c) => [c, VIEWS.map((v) => lab(oklch(c), v))]));
  const d = (a: string, b: string) => distance(labs.get(a)!, labs.get(b)!);
  const worst = (set: string[]) => Math.min(...set.flatMap((a, i) => set.slice(i + 1).map((b) => d(a, b))));
  // Farthest point first, then swap each pick for the grid color that most raises the closest pair.
  const set = [first];
  while (set.length < 5) set.push(grid.reduce((best, c) => (Math.min(...set.map((s) => d(s, c))) > Math.min(...set.map((s) => d(s, best))) ? c : best)));
  for (let pass = 0; pass < 4; pass++)
    for (let k = 1; k < 5; k++)
      for (const c of grid) {
        const next = set.with(k, c);
        if (worst(next) > worst(set)) set[k] = c;
      }
  if (worst(set) < 0.1) console.warn(`closest pair ${worst(set).toFixed(3)} for ${first}`);
  return set;
}

const load = (dir: string) => readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => ({ file: `${dir}/${f}`, color: JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Color }));
const bases = load(BASES), accents = load(ACCENTS);

function write(file: string, color: Color, on: Record<Mode, Rgb[]>, own: Record<Mode, string>): void {
  for (const mode of ['light', 'dark'] as const) {
    const first = anchor(own[mode], on[mode], mode);
    const picked = series(first, on[mode], mode);
    // Right after --chart-5, the order theme.css uses.
    const entries = Object.entries(color[mode]).filter(([k]) => !k.startsWith('--chart-series-'));
    const at = entries.findIndex(([k]) => k === '--chart-5') + 1;
    entries.splice(at, 0, ...picked.map((c, i): [string, string] => [`--chart-series-${i + 1}`, c]));
    color[mode] = Object.fromEntries(entries);
  }
  writeFileSync(file, JSON.stringify(color, null, 2) + '\n');
}

// A base color sits on its own pages. Its series start from its chart color, tinted with the base's hue.
for (const { file, color } of bases) {
  const on = { light: pages(color.light, color.light['--primary'], 'light'), dark: pages(color.dark, color.dark['--primary'], 'dark') };
  write(file, color, on, { light: color.light['--chart-3'], dark: color.dark['--chart-1'] });
}
// An accent can sit on any base color's pages. Its series start from the accent.
for (const { file, color } of accents) {
  const on = { light: [] as Rgb[], dark: [] as Rgb[] };
  for (const mode of ['light', 'dark'] as const) for (const b of bases) on[mode].push(...pages(b.color[mode], color[mode]['--primary'], mode));
  write(file, color, on, { light: color.light['--primary'], dark: color.dark['--primary'] });
}

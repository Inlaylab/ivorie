// Text must stay readable on every own style's surfaces, for every base color, light and dark.
// Translucent glass surfaces are composited over the page background and over each mesh color.
// A pair that is below 4.5 on the solid shadcn base color too (olive muted text) is shadcn's value:
// there a style may not lose more than 0.1 of the solid ratio.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Rgb, contrast, mix, oklch, over } from './color.ts';
import { OWN } from './derive.ts';
import { STYLES } from './hooks.ts';
import { contrastVars } from '../../projects/cli/src/preset.ts';

test('color: black on white is 21, neutral foreground on background is 19.8', () => {
  assert.ok(Math.abs(contrast(oklch('oklch(1 0 0)'), oklch('oklch(0 0 0)')) - 21) < 0.05);
  assert.ok(Math.abs(contrast(oklch('oklch(1 0 0)'), oklch('oklch(0.145 0 0)')) - 19.8) < 0.1);
});

test('color: over() at alpha 0 is the bottom, at 1 the top; alpha in oklch() is ignored', () => {
  assert.deepEqual(over([1, 1, 1], 0, [0, 0, 0]), [0, 0, 0]);
  assert.deepEqual(over([1, 1, 1], 1, [0, 0, 0]), [1, 1, 1]);
  assert.deepEqual(oklch('oklch(1 0 0 / 10%)'), oklch('oklch(1 0 0)'));
});

test('color: mix() interpolates in oklab; half white, half black is L 0.5', () => {
  assert.ok(Math.abs(contrast(mix('oklch(1 0 0)', 'oklch(0 0 0)', 0.5), oklch('oklch(1 0 0)')) - 6) < 0.05);
  assert.deepEqual(mix('oklch(0.3 0.1 200)', 'oklch(0.9 0 0)', 1), oklch('oklch(0.3 0.1 200)'));
});

type Mode = 'light' | 'dark';
/** Own styles that must define a hero surface (`--<style>-hero`). Grows as each material gets its hero card. */
const HERO_STYLES = ['glass', 'bento', 'tint', 'mono', 'clay'];
const ACCENTS = 'tools/registry/accent-colors';
const COLORS = 'tools/registry/base-colors';
/** Text pairs: foreground token on surface token. */
const PAIRS: [string, string][] = [
  ['card-foreground', 'card'],
  ['muted-foreground', 'card'],
  ['popover-foreground', 'popover'],
  ['sidebar-foreground', 'sidebar'],
];

/** `--name: value;` from the derived file's `& {` (light) or `.dark & {` (dark) block. */
function token(css: string, mode: Mode, name: string): string | undefined {
  const head = mode === 'light' ? '\n    & {' : '\n    .dark & {';
  // Every such block: the theme's own, then the ones derive.ts adds to every theme.
  for (let at = css.indexOf(head); at >= 0; at = css.indexOf(head, at + 1)) {
    const value = new RegExp(`--${name}: ([^;]+);`).exec(css.slice(at, css.indexOf('}', at)))?.[1];
    if (value) return value;
  }
  return mode === 'dark' ? token(css, 'light', name) : undefined;
}

const NAMED: Record<string, string> = { black: 'oklch(0 0 0)', white: 'oklch(1 0 0)' };

/**
 * A token value as a color: `var(--x)`, `oklch(…)`, or `color-mix(in oklab, A [p%], B [q%])` of those.
 * Tokens of the style itself are read with `own`, base color tokens with `base`.
 */
function resolve(value: string, base: Record<string, string>, own: (n: string) => string | undefined): string {
  const v = NAMED[value.trim()] ?? value.trim();
  const ref = /^var\(--([a-z0-9-]+)\)$/.exec(v);
  if (ref) return resolve(own(ref[1]) ?? base[`--${ref[1]}`], base, own);
  // Relative color: the source's chroma and hue at a new lightness.
  const from = /^oklch\(from (var\(--[a-z0-9-]+\)) ([\d.]+) c h\)$/.exec(v);
  if (from) return resolve(from[1], base, own).replace(/oklch\(\s*[\d.]+%?/, `oklch(${from[2]}`);
  // A clamped lightness: `min(l, 0.42)` or `max(l, 0.8)`.
  const clamp = /^oklch\(from (var\(--[a-z0-9-]+\)) (min|max)\(l, ([\d.]+)\) c h\)$/.exec(v);
  if (clamp) {
    const source = resolve(clamp[1], base, own);
    const l = Number(/oklch\(\s*([\d.]+)/.exec(source)![1]);
    return source.replace(/oklch\(\s*[\d.]+/, `oklch(${Math[clamp[2] as 'min' | 'max'](l, Number(clamp[3]))}`);
  }
  const m = /^color-mix\(in oklab, (.+?)(?: ([\d.]+)%)?, (.+?)(?: ([\d.]+)%)?\)$/.exec(v);
  if (!m) return v;
  const p = m[2] ? Number(m[2]) / 100 : m[4] ? 1 - Number(m[4]) / 100 : 0.5;
  const [x, y] = [resolve(m[1], base, own), resolve(m[3], base, own)];
  const rgb = mix(x, y, p);
  // Back to oklch() text is not needed: mixes are only ever ends of a chain, so hand back a marker.
  return `rgb:${rgb.join(',')}`;
}

const toRgb = (css: string): Rgb => (css.startsWith('rgb:') ? (css.slice(4).split(',').map(Number) as Rgb) : oklch(css));

for (const file of readdirSync(OWN).filter((f) => f.endsWith('.css'))) {
  const style = file.slice(0, -4);
  const css = readFileSync(join(STYLES, `theme-${style}.css`), 'utf8');
  for (const colorFile of readdirSync(COLORS).filter((f) => f.endsWith('.json'))) {
    const color = JSON.parse(readFileSync(join(COLORS, colorFile), 'utf8')) as Record<Mode, Record<string, string>>;
    for (const mode of ['light', 'dark'] as const) {
      const name = `${style} / ${colorFile.slice(0, -5)} / ${mode}`;
      test(`${name}: text contrast >= 4.5`, () => {
        const base = color[mode];
        // The style's own tokens are named --<style>-*: --glass-alpha, --bento-page, …
        const own = (n: string) => token(css, mode, n.startsWith(`${style}-`) ? n : `${style}-${n}`) ?? token(css, mode, n);
        const t = (n: string): Rgb => toRgb(resolve(`var(--${n})`, base, (x) => (x.startsWith(`${style}-`) ? token(css, mode, x) : undefined)));
        const alpha = Number(own('alpha') ?? 1);
        // Floating panes (popovers, menus, dialogs) have their own, higher alpha.
        const floatAlpha = Number(own('float-alpha') ?? alpha);
        const meshAlpha = Number(own('mesh-alpha') ?? 0);
        const meshes = [1, 2, 3]
          .map((i) => own(`mesh-${i}`))
          .filter((v): v is string => !!v)
          .map((v) => toRgb(resolve(v, base, () => undefined)));
        const page = own('page') ? toRgb(resolve(own('page')!, base, () => undefined)) : t('background');
        const grounds = [page, ...meshes.map((m) => over(m, meshAlpha, page))];
        // A style may mix its muted text from foreground and background, for contrast on its surfaces.
        const mutedMix = own('muted-mix');
        const text = (n: string): Rgb =>
          n === 'muted-foreground' && mutedMix ? mix(base['--foreground'], base['--background'], Number(mutedMix)) : t(n);
        const low: string[] = [];
        for (const [fg, bg] of PAIRS) {
          const need = Math.min(4.5, contrast(t(fg), t(bg)) - 0.1);
          for (const ground of grounds) {
            const ratio = contrast(text(fg), over(t(bg), bg === 'popover' ? floatAlpha : alpha, ground));
            if (ratio < need) low.push(`${fg} on ${bg}: ${ratio.toFixed(2)} < ${need.toFixed(2)}`);
          }
        }
        // The hero card (`emphasis="hero"`): its own surface token, at the pane alpha.
        const hero = own('hero');
        if (HERO_STYLES.includes(style)) assert.ok(hero, `--${style}-hero is missing`);
        if (hero) {
          const surface = toRgb(resolve(hero, base, (x) => (x.startsWith(`${style}-`) ? token(css, mode, x) : undefined)));
          // A filled hero sets its own text color; a tinted one keeps the card text.
          const heroText = own('hero-foreground');
          const texts: [string, Rgb, number][] = heroText
            ? [['hero-foreground', toRgb(resolve(heroText, base, () => undefined)), 4.5]]
            : ['card-foreground', 'muted-foreground'].map((fg) => [fg, text(fg), Math.min(4.5, contrast(t(fg), t('card')) - 0.1)]);
          for (const [fg, rgb, need] of texts) {
            for (const ground of grounds) {
              const ratio = contrast(rgb, over(surface, Number(own('hero-alpha') ?? alpha), ground));
              if (ratio < need) low.push(`${fg} on hero: ${ratio.toFixed(2)} < ${need.toFixed(2)}`);
            }
          }
        }
        // The chosen item as a filled pill (bento: ink, clay: accent).
        const chosen = own('chosen');
        if (chosen) {
          const ratio = contrast(toRgb(resolve(own('chosen-foreground')!, base, () => undefined)), toRgb(resolve(chosen, base, () => undefined)));
          if (ratio < 4.5) low.push(`chosen pill: ${ratio.toFixed(2)} < 4.5`);
        }
        // Text straight on the page (headings, page descriptions).
        for (const fg of ['foreground', 'muted-foreground']) {
          const need = Math.min(4.5, contrast(t(fg), t('background')) - 0.1);
          const ratio = contrast(text(fg), page);
          if (ratio < need) low.push(`${fg} on page: ${ratio.toFixed(2)} < ${need.toFixed(2)}`);
        }
        assert.deepEqual(low, []);
      });
    }
  }
}

// The contrast dial: soft must keep muted text readable, high must raise it.
for (const colorFile of readdirSync(COLORS).filter((f) => f.endsWith('.json'))) {
  const color = JSON.parse(readFileSync(join(COLORS, colorFile), 'utf8')) as Record<Mode, Record<string, string>>;
  for (const mode of ['light', 'dark'] as const) {
    test(`contrast dial / ${colorFile.slice(0, -5)} / ${mode}: soft keeps muted text, high raises it`, () => {
      const vars = color[mode];
      const muted = (level: string) => toRgb(resolve({ ...vars, ...contrastVars(vars, level) }['--muted-foreground'], vars, () => undefined));
      const card = oklch(vars['--card']);
      const solid = contrast(oklch(vars['--muted-foreground']), card);
      assert.ok(contrast(muted('soft'), card) >= Math.min(4.5, solid - 0.1), `soft: ${contrast(muted('soft'), card).toFixed(2)}`);
      assert.ok(contrast(muted('high'), card) > solid, `high: ${contrast(muted('high'), card).toFixed(2)} <= ${solid.toFixed(2)}`);
    });
  }
}

// A hero filled with --primary must read for every accent, not only the base colors.
const neutral = JSON.parse(readFileSync(join(COLORS, 'neutral.json'), 'utf8')) as Record<Mode, Record<string, string>>;
for (const file of readdirSync(OWN).filter((f) => f.endsWith('.css'))) {
  const style = file.slice(0, -4);
  const css = readFileSync(join(STYLES, `theme-${style}.css`), 'utf8');
  if (!token(css, 'light', `${style}-hero-foreground`)) continue;
  test(`${style} hero: text on the fill for every accent`, () => {
    const low: string[] = [];
    for (const accentFile of readdirSync(ACCENTS)) {
      const accent = JSON.parse(readFileSync(join(ACCENTS, accentFile), 'utf8')) as Record<Mode, Record<string, string>>;
      for (const mode of ['light', 'dark'] as const) {
        const base = { ...neutral[mode], ...accent[mode] };
        const ownToken = (x: string) => (x.startsWith(`${style}-`) ? token(css, mode, x) : undefined);
        const color = (n: string) => toRgb(resolve(token(css, mode, `${style}-${n}`)!, base, ownToken));
        const need = Math.min(4.5, contrast(oklch(base['--primary-foreground']), oklch(base['--primary'])) - 0.1);
        const ratio = contrast(color('hero-foreground'), color('hero'));
        if (ratio < need) low.push(`${accentFile.slice(0, -5)} ${mode}: ${ratio.toFixed(2)} < ${need.toFixed(2)}`);
      }
    }
    assert.deepEqual(low, []);
  });
}

// The ambient dial: page light tokens `--<style>-light-N: color-mix(in oklch, var(--x) min(100%, calc(P% * var(--iv-ambient, 1))), transparent)`.
// At vivid (2.5) the haze must not take text on the panes below the usual rule.
const AMBIENT_VIVID = 2.5;
const LIGHT = /^color-mix\(in oklch, var\(--([a-z0-9-]+)\) min\(100%, calc\(([\d.]+)% \* var\(--iv-ambient, 1\)\)\), transparent\)$/;
for (const file of readdirSync(OWN).filter((f) => f.endsWith('.css'))) {
  const style = file.slice(0, -4);
  const css = readFileSync(join(STYLES, `theme-${style}.css`), 'utf8');
  if (!css.includes('var(--iv-ambient, 1)')) continue;
  for (const colorFile of readdirSync(COLORS).filter((f) => f.endsWith('.json'))) {
    const color = JSON.parse(readFileSync(join(COLORS, colorFile), 'utf8')) as Record<Mode, Record<string, string>>;
    for (const mode of ['light', 'dark'] as const) {
      test(`${style} / ${colorFile.slice(0, -5)} / ${mode}: text stays readable at ambient vivid`, () => {
        const base = color[mode];
        const own = (n: string) => token(css, mode, `${style}-${n}`);
        const page = toRgb(resolve(own('page') ?? 'var(--background)', base, () => undefined));
        const lights = [1, 2, 3].map((i) => own(`light-${i}`)).filter((v): v is string => !!v && v !== 'transparent');
        const grounds = [page, ...lights.map((v) => {
          const m = LIGHT.exec(v);
          assert.ok(m, `light token not in the ambient form: ${v}`);
          return over(toRgb(base[`--${m[1]}`]), Math.min(1, (Number(m[2]) / 100) * AMBIENT_VIVID), page);
        })];
        const alpha = Number(own('alpha') ?? 1);
        const mix = own('muted-mix');
        const muted = mix ? mix_(base, Number(mix)) : oklch(base['--muted-foreground']);
        const low: string[] = [];
        for (const ground of grounds) {
          const pane = over(oklch(base['--card']), alpha, ground);
          for (const [name, fg] of [['card-foreground', oklch(base['--card-foreground'])], ['muted-foreground', muted]] as const) {
            const need = Math.min(4.5, contrast(oklch(base[`--${name}`]), oklch(base['--card'])) - 0.1);
            const ratio = contrast(fg, pane);
            if (ratio < need) low.push(`${name}: ${ratio.toFixed(2)} < ${need.toFixed(2)}`);
          }
        }
        assert.deepEqual(low, []);
      });
    }
  }
}
function mix_(base: Record<string, string>, p: number): Rgb {
  return mix(base['--foreground'], base['--background'], p);
}

// The theme re-declares --muted-foreground on every descendant, so the :root value contrastVars writes
// never reaches it. The high dial reaches it through --iv-muted-keep instead.
test('own themes: muted text follows the contrast dial (--iv-muted-keep)', () => {
  for (const file of readdirSync(OWN).filter((f) => f.endsWith('.css'))) {
    const css = readFileSync(join(OWN, file), 'utf8');
    for (const m of css.matchAll(/--muted-foreground:\s*color-mix\([^;]*-muted-mix[^;]*;/g)) {
      assert.match(m[0], /var\(--iv-muted-keep, 1\)/, file);
    }
  }
});

// Nacre's main button and focus ring are ink, not the accent: they have to read for every base and accent.
// The chosen item is filled with the accent, and its text has to read on that.
const nacre = readFileSync(join(STYLES, 'theme-nacre.css'), 'utf8');
test('nacre: button, chosen item and focus ring for every base and accent', () => {
  const low: string[] = [];
  for (const colorFile of readdirSync(COLORS).filter((f) => f.endsWith('.json'))) {
    const color = JSON.parse(readFileSync(join(COLORS, colorFile), 'utf8')) as Record<Mode, Record<string, string>>;
    for (const accentFile of [null, ...readdirSync(ACCENTS)]) {
      const accent = accentFile ? (JSON.parse(readFileSync(join(ACCENTS, accentFile), 'utf8')) as Record<Mode, Record<string, string>>) : null;
      for (const mode of ['light', 'dark'] as const) {
        const base = { ...color[mode], ...accent?.[mode] };
        const own = (x: string) => (x.startsWith('nacre-') ? token(nacre, mode, x) : undefined);
        const c = (n: string) => toRgb(resolve(`var(--nacre-${n})`, base, own));
        const where = `${colorFile.slice(0, -5)} / ${accentFile?.slice(0, -5) ?? 'base'} / ${mode}`;
        const button = contrast(c('button-foreground'), c('button'));
        if (button < 4.5) low.push(`${where}: button ${button.toFixed(2)}`);
        const chosen = contrast(c('chosen-foreground'), c('chosen'));
        if (chosen < 4.5) low.push(`${where}: chosen item ${chosen.toFixed(2)}`);
        const muted = mix(base['--foreground'], base['--background'], Number(token(nacre, mode, 'nacre-muted-mix')));
        for (const ground of ['page', 'pane']) {
          const ratio = contrast(c('focus'), c(ground));
          if (ratio < 3) low.push(`${where}: focus on ${ground} ${ratio.toFixed(2)}`);
          for (const [name, text] of [['text', oklch(base['--foreground'])], ['muted text', muted]] as const) {
            const read = contrast(text, c(ground));
            if (read < 4.5) low.push(`${where}: ${name} on ${ground} ${read.toFixed(2)}`);
          }
        }
      }
    }
  }
  assert.deepEqual(low, []);
});

// Frame puts small muted text on its wells (sidebar, keys) and red text on a red tint.
const frame = readFileSync(join(STYLES, 'theme-frame.css'), 'utf8');
test('frame: muted text reads on the wells, red text on its tint', () => {
  const low: string[] = [];
  for (const colorFile of readdirSync(COLORS).filter((f) => f.endsWith('.json'))) {
    const color = JSON.parse(readFileSync(join(COLORS, colorFile), 'utf8')) as Record<Mode, Record<string, string>>;
    for (const mode of ['light', 'dark'] as const) {
      const base = color[mode];
      const well = toRgb(resolve(token(frame, mode, 'frame-well')!, base, () => undefined));
      const mixed = token(frame, mode, 'frame-muted-mix');
      const muted = mixed ? mix(base['--foreground'], base['--background'], Number(mixed)) : oklch(base['--muted-foreground']);
      const card = oklch(base['--card']);
      const red = over(oklch(base['--destructive']), mode === 'light' ? 0.1 : 0.2, card);
      const redText = /cn-badge-variant-destructive[^}]*text-\[color-mix\(in_oklab,var\(--destructive\),var\(--foreground\)_28%\)\]/.test(frame)
        ? mix(base['--destructive'], base['--foreground'], 0.72)
        : oklch(base['--destructive']);
      for (const [name, ratio] of [['muted on well', contrast(muted, well)], ['red on tint', contrast(redText, red)]] as const) {
        if (ratio < 4.5) low.push(`${colorFile} ${mode}: ${name} ${ratio.toFixed(2)}`);
      }
    }
  }
  assert.deepEqual(low, []);
});

// Dark accents are deep fills. As text they need their own lightness (derive.ts ACCENT_TEXT).
test('accent text (link, soft secondary) reads in every own style and accent', () => {
  const low: string[] = [];
  for (const file of readdirSync(OWN).filter((f) => f.endsWith('.css'))) {
    const css = readFileSync(join(STYLES, `theme-${file}`), 'utf8');
    assert.match(css, /& \.cn-button-variant-link,\s*& \.cn-badge-variant-link \{\s*@apply text-\(--iv-accent-text\);/, file);
    assert.doesNotMatch(css, /variant-secondary \{\s*@apply[^;]* text-primary /, file);
    const max = Number(/--iv-accent-text: oklch\(from var\(--primary\) min\(l, ([\d.]+)\) c h\)/.exec(css)?.[1]);
    const min = Number(/--iv-accent-text: oklch\(from var\(--primary\) max\(l, ([\d.]+)\) c h\)/.exec(css)?.[1]);
    for (const accentFile of readdirSync(ACCENTS).filter((f) => f.endsWith('.json'))) {
      const accent = JSON.parse(readFileSync(join(ACCENTS, accentFile), 'utf8')) as Record<Mode, Record<string, string>>;
      for (const colorFile of readdirSync(COLORS).filter((f) => f.endsWith('.json'))) {
        const color = JSON.parse(readFileSync(join(COLORS, colorFile), 'utf8')) as Record<Mode, Record<string, string>>;
        for (const mode of ['light', 'dark'] as const) {
          const primary = accent[mode]['--primary'] ?? color[mode]['--primary'];
          const l = Number(/oklch\(([\d.]+)/.exec(primary)![1]);
          const text = oklch(primary.replace(/oklch\([\d.]+/, `oklch(${mode === 'light' ? Math.min(l, max) : Math.max(l, min)}`));
          const card = oklch(color[mode]['--card']);
          const grounds = { background: oklch(color[mode]['--background']), card, hover: mix(primary, color[mode]['--card'], mode === 'light' ? 0.18 : 0.26) };
          for (const [name, ground] of Object.entries(grounds)) {
            const ratio = contrast(text, ground);
            if (!(ratio >= 4.5)) low.push(`${file} ${accentFile} ${colorFile} ${mode} ${name}: ${ratio.toFixed(2)}`);
          }
        }
      }
    }
  }
  assert.deepEqual(low, []);
});

// Non-text contrast (WCAG 1.4.11), which axe does not test. Every theme names three colors and draws with them:
// --<p>-focus (the focus ring, drawn at 50% alpha or more), --<p>-edge (the edge of a field, box or radio: a border
// or a well's fill) and --<p>-track (an off switch, a slider track). Each needs 3:1 on the page and on the pane,
// for every base color and accent, light and dark. Slate's tokens are named --graphite-*.
const PREFIX: Record<string, string> = { slate: 'graphite' };
/** The weakest a focus ring is drawn: `ring-ring/50`. */
const RING_ALPHA = 0.5;

/** A token value as a color and an alpha: `color-mix(in oklab, X p%, transparent)` is X at p. */
function paint(value: string, base: Record<string, string>, own: (n: string) => string | undefined): [Rgb, number] {
  const v = value.trim();
  const ref = /^var\(--([a-z0-9-]+)\)$/.exec(v);
  if (ref && own(ref[1])) return paint(own(ref[1])!, base, own);
  const clear = /^color-mix\(in oklab, (.+?) ([\d.]+)%, transparent\)$/.exec(v);
  if (clear) {
    const [rgb, a] = paint(clear[1], base, own);
    return [rgb, a * (Number(clear[2]) / 100)];
  }
  return [toRgb(resolve(v, base, own)), 1];
}

// Viénot, Brettel and Mollon 1999: deutan and protan views, in linear sRGB.
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const CVD: Record<string, number[][]> = {
  deutan: [[0.29275, 0.70725, 0], [0.29275, 0.70725, 0], [-0.02234, 0.02234, 1]],
  protan: [[0.11238, 0.88762, 0], [0.11238, 0.88762, 0], [0.00401, -0.00401, 1]],
};

/** OKLab of an sRGB color, seen as `view`: normal, deutan or protan. */
function oklab(rgb: Rgb, view: string): number[] {
  let c = rgb.map(lin);
  if (CVD[view]) c = CVD[view].map((row) => Math.max(0, row[0] * c[0] + row[1] * c[1] + row[2] * c[2]));
  const [r, g, b] = c;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
const deltaE = (a: Rgb, b: Rgb, view: string) => {
  const [x, y] = [oklab(a, view), oklab(b, view)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};

test('oklab: white is L 1, a grey stays a grey, red and green come closer for a deutan', () => {
  assert.ok(Math.abs(oklab([1, 1, 1], 'normal')[0] - 1) < 1e-3);
  assert.ok(deltaE([0.5, 0.5, 0.5], [0.5, 0.5, 0.5], 'deutan') < 1e-6);
  assert.ok(deltaE([1, 0, 0], [0, 0.5, 0], 'normal') > deltaE([1, 0, 0], [0, 0.5, 0], 'deutan'));
});

for (const file of readdirSync(OWN).filter((f) => f.endsWith('.css'))) {
  const style = file.slice(0, -4);
  const p = PREFIX[style] ?? style;
  const css = readFileSync(join(STYLES, `theme-${style}.css`), 'utf8');
  test(`${style}: draws focus, edges and tracks with its checked colors`, () => {
    assert.match(css, new RegExp(`--ring: var\\(--${p}-focus\\);`), 'focus ring');
    // A light accent (lime, yellow, saffron) does not fill the main button: lookVars sets --iv-button to ink.
    assert.match(css, /cn-button-variant-default \{\s*@apply bg-\[var\(--iv-button,var\(--primary\)\)\]/, 'main button from --iv-button');
    const weak = [...css.matchAll(/ring-ring\/(\d+)/g)].map((m) => Number(m[1])).filter((a) => a < RING_ALPHA * 100);
    assert.deepEqual(weak, [], 'focus ring under 50% alpha');
    // A recommended plan or a lead stat (`emphasis="hero"`) must look different in every theme.
    assert.match(css, /\.cn-card\[data-emphasis='hero'\]/, 'hero card');
    // A theme that set the series would override the user's chart color.
    assert.doesNotMatch(css, /--chart-series-\d:/, 'theme sets no chart series');
    for (const [hook, name] of [['cn-input', 'edge'], ['cn-checkbox', 'edge'], ['cn-switch', 'track'], ['cn-slider-track', 'track'], ['cn-file-upload-dropzone', 'edge']]) {
      const rules = [...css.matchAll(new RegExp(`\\.${hook}[,\\s][^{]*\\{([^}]*)\\}`, 'g'))].map((m) => m[1]).join('\n');
      assert.match(rules, new RegExp(`--${p}-${name}\\b`), `.${hook} uses --${p}-${name}`);
    }
  });
  for (const colorFile of readdirSync(COLORS).filter((f) => f.endsWith('.json'))) {
    const color = JSON.parse(readFileSync(join(COLORS, colorFile), 'utf8')) as Record<Mode, Record<string, string>>;
    for (const mode of ['light', 'dark'] as const) {
      test(`${style} / ${colorFile.slice(0, -5)} / ${mode}: focus, edges, tracks and chart series >= 3`, () => {
        const low: string[] = [];
        for (const accentFile of [null, ...readdirSync(ACCENTS)]) {
          const accent = accentFile ? (JSON.parse(readFileSync(join(ACCENTS, accentFile), 'utf8')) as Record<Mode, Record<string, string>>) : null;
          const base = { ...color[mode], ...accent?.[mode] };
          const ownToken = (x: string) => (x.startsWith(`${p}-`) || x === 'destructive' ? token(css, mode, x) : undefined);
          const own = (n: string) => token(css, mode, `${p}-${n}`);
          const c = (v: string) => toRgb(resolve(v, base, ownToken));
          const page = c(own('page') ?? 'var(--background)');
          const meshAlpha = Number(own('mesh-alpha') ?? 0);
          const meshes = [1, 2, 3].map((i) => own(`mesh-${i}`)).filter((v): v is string => !!v).map((v) => over(c(v), meshAlpha, page));
          const alpha = Number(own('alpha') ?? 1);
          const pane = c(own('pane') ?? own('tile') ?? 'var(--card)');
          const surfaces = [page, ...meshes].flatMap((g, i): [string, Rgb][] => [[`page${i || ''}`, g], [`pane${i || ''}`, over(pane, alpha, g)]]);
          const where = accentFile?.slice(0, -5) ?? 'base';
          for (const [name, scale] of [['focus', RING_ALPHA], ['edge', 1], ['track', 1]] as const) {
            const value = own(name);
            if (!value) {
              low.push(`--${p}-${name} is missing`);
              continue;
            }
            const [rgb, a] = paint(value, base, ownToken);
            for (const [at, s] of surfaces) {
              const ratio = contrast(over(rgb, a * scale, s), s);
              if (ratio < 3) low.push(`${where}: ${name} on ${at} ${ratio.toFixed(2)}`);
            }
          }
          // Text off the card: an error on the page or the pane, and the label of a filled button.
          for (const [at, s] of surfaces.slice(0, 2)) {
            const ratio = contrast(c('var(--destructive)'), s);
            if (ratio < 4.5) low.push(`${where}: destructive text on ${at} ${ratio.toFixed(2)}`);
          }
          const button = contrast(c('var(--primary-foreground)'), c('var(--primary)'));
          if (button < 4.5) low.push(`${where}: button text on primary ${button.toFixed(2)}`);
          // Several series: five colors, each 3:1 on the page and apart for everyone (OKLab ΔE 0.10).
          // They come from the color (tools/registry/chart-series.ts), never from the theme, so they follow the accent.
          const series = [1, 2, 3, 4, 5].map((i) => base[`--chart-series-${i}`]);
          if (series.some((v) => !v)) {
            low.push('--chart-series-1..5 missing');
            continue;
          }
          const rgbs = series.map((v) => c(v!));
          for (const [i, rgb] of rgbs.entries()) {
            const ratio = contrast(rgb, page);
            if (ratio < 3) low.push(`${where}: chart-series-${i + 1} on page ${ratio.toFixed(2)}`);
          }
          for (const view of ['normal', 'deutan', 'protan'])
            for (let i = 0; i < 5; i++)
              for (let j = i + 1; j < 5; j++) {
                const d = deltaE(rgbs[i], rgbs[j], view);
                if (d < 0.1) low.push(`${where}: chart-series-${i + 1} and ${j + 1}, ${view}: ΔE ${(d * 100).toFixed(1)}`);
              }
        }
        assert.deepEqual([...new Set(low)], []);
      });
    }
  }
}

// Bento sets tiles off the page by tone alone. In dark they stand off at least as clearly as in light.
test('bento: dark tiles stand off the page at least as much as light ones', () => {
  const own = readFileSync(join(OWN, 'bento.css'), 'utf8');
  const lift = Number(/--bento-tile: color-mix\(in oklab, var\(--card\), white (\d+)%\)/.exec(own)![1]) / 100;
  const low: string[] = [];
  for (const f of readdirSync(COLORS).filter((x) => x.endsWith('.json'))) {
    const { light, dark } = JSON.parse(readFileSync(join(COLORS, f), 'utf8')) as Record<Mode, Record<string, string>>;
    const lightRatio = contrast(oklch(light['--card']), mix(light['--foreground'], light['--muted'], 0.04));
    const darkRatio = contrast(mix('oklch(1 0 0)', dark['--card'], lift), oklch(dark['--background']));
    if (darkRatio < lightRatio) low.push(`${f}: dark ${darkRatio.toFixed(2)} < light ${lightRatio.toFixed(2)}`);
  }
  assert.deepEqual(low, []);
});

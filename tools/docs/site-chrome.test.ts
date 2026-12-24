// The site chrome's CSS rules that a review would miss: previews and demos keep their real theme,
// the palette is the one in DESIGN.md and readable, line-art keeps its finished drawing under reduced motion, no header blur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHighlighter, createRenderer } from './content.ts';

const css = readFileSync(new URL('../../apps/docs/src/styles.css', import.meta.url), 'utf8');

/** The body of the first rule whose selector line is exactly `selector`. */
function block(selector: string): string {
  const start = css.indexOf(`\n${selector} {`);
  assert.notEqual(start, -1, `no rule for ${selector}`);
  return css.slice(start, css.indexOf('\n}', start));
}

/** Every rule body whose selector line is exactly `selector`, joined. */
function blocks(selector: string): string {
  return css.split(`\n${selector} {`).slice(1).map((b) => b.slice(0, b.indexOf('\n}'))).join('\n');
}

const LIGHT = '.docs-shell, .docs-chrome';
// The black band on Home (.docs-ink) shares the dark palette.
const DARK = '.docs-shell:is(.dark *), .docs-chrome:is(.dark *), .docs-ink';
const DEMO = ':where(.docs-shell :is(.docs-stage, .docs-demo))';

test('the palette sits on the shell, never on <body>: preview pages and the menus a demo opens keep the real theme', () => {
  for (const sel of [LIGHT, DARK]) assert.match(block(sel), /--background:/);
  // The chrome aliases are declared again where a palette is, so they resolve against it, not :root's.
  assert.match(block('.docs-shell, .docs-chrome, .docs-field, .docs-field-auto:is(.dark *), .docs-header, .docs-ink'), /--docs-line: var\(--border\)/);
  assert.doesNotMatch(blocks('body'), /--(background|foreground|card|primary):/);
});

test('dark is right from the first paint: Angular inlines only rules that match the light server markup', () => {
  // It drops `.dark x` and `:is(x)`, and keeps `x:is(.dark *)`. Without these the page starts in another palette until the stylesheet loads.
  assert.deepEqual(css.match(/^ *:is\(\.docs-(shell|chrome)[^{]*\) \{/gm) ?? [], []);
  assert.deepEqual(css.match(/^\.dark [^{]*(docs-shell|docs-chrome|\.shiki)[^{]*/gm) ?? [], []);
});

test('code comments read at 4.5:1 on the code pane', async () => {
  const { html } = createRenderer(await createHighlighter())('```ts\n// a comment\n```');
  const color = /--shiki-light:\s*(#[0-9a-fA-F]{6})/.exec(html.slice(html.indexOf('class="line"')))![1];
  assert.ok(ratio(color, token(LIGHT, 'card')!) >= 4.5, color);
});

test('stages and doc demos show the default theme as installed: its colors and its font', () => {
  // Inside the site only: on a preview page the look sits on <body>, and a reset below it would hide its base color.
  for (const t of ['background', 'foreground', 'card', 'popover', 'primary', 'primary-foreground', 'muted', 'border', 'input']) {
    assert.ok(block(DEMO).includes('--' + t + ': var(--docs-default-' + t + ');'), t);
    assert.ok(block(':root').includes('--docs-default-' + t + ': var(--' + t + ');'), t);
  }
  assert.match(block(DEMO), /--font-sans: "Atkinson Hyperlegible Next Variable"/);
});

const token = (sel: string, name: string) => new RegExp('\\n  --' + name + ': (#[0-9a-fA-F]{6});').exec(blocks(sel))?.[1];
const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string): number => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

test('DESIGN.md and styles.css name the same colors', () => {
  const rows = readFileSync(new URL('../../docs/DESIGN.md', import.meta.url), 'utf8').split('\n');
  for (const name of ['field', 'on-field', 'on-field-muted', 'brand', 'background', 'foreground', 'card', 'muted-foreground']) {
    const row = rows.find((l) => l.startsWith('| `--' + name + '` |'));
    assert.ok(row, 'DESIGN.md has no row for --' + name);
    const [light, dark] = row.match(/#[0-9a-fA-F]{6}/g)!;
    // The theme sets --muted-foreground on every element, so the site keeps its own under another name.
    const variable = name === 'muted-foreground' ? 'docs-quiet' : name;
    assert.equal(token(LIGHT, variable), light, name + ', light');
    assert.equal(token(DARK, variable) ?? token(LIGHT, variable), dark, name + ', dark');
  }
});

test('site text reads at 4.5:1 on every ground, in both modes and on the field', () => {
  const reads = (text: string | undefined, ground: string | undefined, what: string) => {
    assert.ok(text && ground, what + ': no color');
    assert.ok(ratio(text, ground) >= 4.5, what + ': ' + ratio(text, ground).toFixed(2));
  };
  for (const sel of [LIGHT, DARK]) {
    for (const ground of ['background', 'card', 'muted', 'popover']) {
      for (const text of ['foreground', 'docs-quiet', 'brand']) reads(token(sel, text), token(sel, ground), sel + ' ' + text + ' on ' + ground);
    }
  }
  for (const text of ['on-field', 'on-field-muted']) reads(token(LIGHT, text), token(LIGHT, 'field'), text + ' on the field');
  reads(token('.docs-field-auto:is(.dark *)', 'brand'), token(LIGHT, 'field'), 'the accent on the field');
});

test('the page never scrolls sideways: the shell clips full-bleed grounds', () => {
  assert.match(blocks('.docs-shell'), /overflow-x: clip/);
});

test('reduced motion shows the finished drawing at once', () => {
  const reduce = css.split('@media (prefers-reduced-motion: reduce)').slice(1).map((b) => b.slice(0, b.indexOf('\n}')));
  assert.ok(reduce.some((b) => /\.docs-draw,\s*\.docs-node\s*\{\s*animation: none;/.test(b)));
});

test('the docs sidebar has the palette too, and stages reset it to the default preset', () => {
  for (const sel of [LIGHT, DARK]) {
    for (const t of ['--sidebar', '--sidebar-foreground', '--sidebar-accent', '--sidebar-accent-foreground', '--sidebar-border']) {
      assert.match(block(sel), new RegExp(`\\n  ${t}:`), `${sel} sets ${t}`);
    }
  }
  assert.match(block(DEMO), /--sidebar: var\(--docs-default-sidebar\)/);
});

test('header, pages and footer share one width, with no line down each side', () => {
  const html = readFileSync(new URL('../../apps/docs/src/app/app.html', import.meta.url), 'utf8');
  assert.match(html, /docs\(\) \? '[^']*docs-rail/);
  assert.match(html, /docs\(\) \? '[^']*flex-1/);
  // In the components layer, so a utility can override it (unlayered CSS beats every layer).
  const at = css.indexOf('\n  .docs-rail {');
  assert.ok(at > css.indexOf('@layer components {'));
  const rail = css.slice(at, css.indexOf('}', at));
  assert.match(rail, /max-width: var\(--docs-width\)/);
  assert.doesNotMatch(rail, /border-inline/);
});

test('the docs sidebar hydrates eagerly; only its nav is deferred', () => {
  const html = readFileSync(new URL('../../apps/docs/src/app/app.html', import.meta.url), 'utf8');
  const deferred = html.slice(html.indexOf('@defer'), html.indexOf('}', html.indexOf('@defer')));
  assert.doesNotMatch(deferred, /<iv-sidebar/);
  assert.match(deferred, /<docs-site-nav/);
});

test('the site fonts are the two in DESIGN.md, with a generic fallback only', () => {
  const body = block(LIGHT);
  // One family for headings and text. The fallback face is Arial sized to Aspekta, so the headline does not jump.
  assert.match(body, /--font-display: "Aspekta Variable", "Aspekta Fallback", sans-serif;/);
  assert.match(body, /--font-sans: "Aspekta Variable", sans-serif;/);
  // Only the fonts in use are loaded.
  assert.doesNotMatch(css, /@fontsource-variable\/manrope/);
  assert.match(body, /--font-mono: "Atkinson Hyperlegible Mono Variable", monospace;/);
});

test('numbers on Home are set in Atkinson Hyperlegible Next: its 1 has a foot, so rolling digits keep even gaps', () => {
  assert.match(block('.docs-numeral'), /font: 700 2rem\/1 "Atkinson Hyperlegible Next Variable", sans-serif;/);
});

test('line-art animations keep the finished drawing under reduced motion', () => {
  for (const sel of ['.docs-draw', '.docs-node']) {
    const anim = block(sel).match(/animation:[^;]+;/);
    assert.ok(anim, `${sel} has an animation`);
    assert.match(anim[0], /\bboth\b/, `${sel} keeps its end state`);
  }
});

test('the header stays unblurred', () => {
  assert.doesNotMatch(block('.docs-header'), /backdrop-filter/);
});

test('docs prose wraps pretty: no word alone on the last line of a paragraph', () => {
  assert.match(block('.docs-prose :where(p, li)'), /text-wrap: pretty/);
});

test("doc demos sit on the theme's page ground, as installed: outline and dashed edges stay visible", () => {
  assert.match(block('.docs-stage.docs-demo'), /background-color: var\(--background\);/);
});

test('a segmented control marks its choice with a raised thumb on the track, not the blue fill', () => {
  const seg = css.slice(css.indexOf('.docs-seg {'), css.indexOf('/* Inside the item: the track scrolls'));
  const chosen = /& > :is\(:has\(:checked\), \[aria-current='page'\]\) \{([^}]*)\}/.exec(seg)![1];
  assert.match(chosen, /background: var\(--docs-thumb\);/);
  assert.doesNotMatch(chosen, /docs-chosen/);
  for (const sel of [LIGHT, DARK]) assert.ok(token(sel, 'docs-thumb'), sel);
});

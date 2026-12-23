import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PRESET, DIALS, FILL_PRESET, SHARED_DIALS, dialVars, savedLook, withSavedDials, RADII, chartSource, RETIRED_THEMES, checkPreset, decodePreset, encodePreset, lookVars, resolvePreset } from '../src/preset.ts';
import { PRESET_GOLDEN } from './preset.fixture.ts';
import type { RegistryIndex } from '../src/registry.ts';

const index = {
  version: '0.0.0',
  items: [],
  themes: ['slate'],
  baseColors: ['neutral'],
  fonts: ['system'],
  radii: ['default'],
  presets: { default: FILL_PRESET },
} satisfies RegistryIndex;

test('encode then decode returns the same preset', () => {
  const code = encodePreset(FILL_PRESET);
  assert.match(code, /^ivp1_[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodePreset(code), FILL_PRESET);
});

test('undefined and "default" resolve to the index default', () => {
  assert.deepEqual(resolvePreset(undefined, index), FILL_PRESET);
  assert.deepEqual(resolvePreset('default', index), FILL_PRESET);
});

test('a code with an unknown theme throws with the options', () => {
  const code = encodePreset({ ...FILL_PRESET, theme: 'clay' });
  assert.throws(() => resolvePreset(code, index), { message: 'unknown theme "clay" (available: slate)' });
});

test('an unknown name throws', () => {
  assert.throws(() => resolvePreset('xyz', index), { message: 'unknown theme "xyz"' });
});

test('a bad code throws', () => {
  assert.throws(() => decodePreset('ivp1_!!!'), { message: 'invalid preset code' });
  assert.throws(() => resolvePreset('ivp1_e30', index), { message: 'invalid preset code' });
});

// Made by 1.0 and 1.1, before fontHeading. Must never change.
const CODE_1_1 =
  'ivp1_eyJiYXNlQ29sb3IiOiJuZXV0cmFsIiwiZm9udCI6InN5c3RlbSIsInJhZGl1cyI6ImRlZmF1bHQiLCJzdHlsZSI6Im1haWEifQ';

test('the 1.1 default (maia) still gives the 1.1 code', () => {
  assert.equal(encodePreset({ ...FILL_PRESET, theme: 'maia' }), CODE_1_1);
});

test('a 1.1 code decodes with fontHeading inherit; maia, removed in 2.0, gives clay', () => {
  assert.deepEqual(decodePreset(CODE_1_1), { ...FILL_PRESET, theme: 'clay', fontHeading: 'inherit' });
  assert.equal(FILL_PRESET.fontHeading, 'inherit');
});

test('the golden preset round-trips to its code', () => {
  assert.equal(encodePreset(PRESET_GOLDEN.preset), PRESET_GOLDEN.code);
  assert.deepEqual(decodePreset(PRESET_GOLDEN.code), PRESET_GOLDEN.preset);
});

const full = {
  ...index,
  themes: ['maia', 'slate'],
  baseColors: ['neutral', 'olive'],
  fonts: ['system', 'inter', 'lora'],
  radii: Object.keys(RADII),
} satisfies RegistryIndex;

test('checkPreset accepts the golden preset', () => {
  assert.doesNotThrow(() => checkPreset(PRESET_GOLDEN.preset, full));
});

test('fontHeading must be inherit or a real font, not system', () => {
  assert.throws(() => checkPreset({ ...FILL_PRESET, fontHeading: 'system' }, full), {
    message: 'unknown fontHeading "system" (available: inherit, inter, lora)',
  });
});

test('fontMono: system is left out of the code; a mono font round-trips', () => {
  assert.equal(FILL_PRESET.fontMono, 'system');
  assert.equal(decodePreset(CODE_1_1).fontMono, 'system');
  const p = { ...PRESET_GOLDEN.preset, fontMono: 'lora' };
  assert.notEqual(encodePreset(p), PRESET_GOLDEN.code);
  assert.deepEqual(decodePreset(encodePreset(p)), p);
});

test('fontMono must be system or a real font', () => {
  assert.doesNotThrow(() => checkPreset({ ...FILL_PRESET, fontMono: 'inter' }, full));
  assert.throws(() => checkPreset({ ...FILL_PRESET, fontMono: 'nope' }, full), {
    message: 'unknown fontMono "nope" (available: system, inter, lora)',
  });
});

test('RADII: default keeps the style radius, the rest set --radius', () => {
  assert.deepEqual(RADII, { default: null, none: '0', small: '0.45rem', medium: '0.625rem', large: '0.875rem' });
});

test('iconLibrary: left out of the code when lucide, kept otherwise, checked', () => {
  assert.equal(encodePreset(FILL_PRESET), encodePreset({ ...FILL_PRESET, iconLibrary: undefined as unknown as string }));
  const tabler = encodePreset({ ...FILL_PRESET, iconLibrary: 'tabler' });
  assert.notEqual(tabler, encodePreset(FILL_PRESET));
  assert.equal(resolvePreset(tabler, index).iconLibrary, 'tabler');
  const bad = encodePreset({ ...FILL_PRESET, iconLibrary: 'feather' });
  assert.throws(() => resolvePreset(bad, index), /unknown iconLibrary "feather"/);
});

test('accent fields: left out of the code at their defaults, kept and checked otherwise', () => {
  const withAccents = { ...index, accents: ['blue', 'rose'] } satisfies RegistryIndex;
  // Old codes (no accent fields) decode to the defaults.
  assert.deepEqual(decodePreset(CODE_1_1), { ...FILL_PRESET, theme: 'clay' });
  const p = { ...FILL_PRESET, accent: 'blue', chartColor: 'rose', menuAccent: 'bold' };
  assert.deepEqual(resolvePreset(encodePreset(p), withAccents), p);
  assert.throws(() => checkPreset({ ...FILL_PRESET, accent: 'teal' }, withAccents), /unknown accent "teal" \(available: base, blue, rose\)/);
  assert.throws(() => checkPreset({ ...FILL_PRESET, chartColor: 'teal' }, withAccents), /unknown chartColor "teal"/);
  assert.throws(() => checkPreset({ ...FILL_PRESET, menuAccent: 'loud' }, withAccents), /unknown menuAccent "loud"/);
});

test('lookVars: accent over base, charts from their source, bold menu accent', () => {
  const base = { '--primary': 'p0', '--primary-foreground': 'f0', '--accent': 'a0', '--accent-foreground': 'af0', '--chart-1': 'g1', '--chart-2': 'g2', '--chart-3': 'g3', '--chart-4': 'g4', '--chart-5': 'g5' };
  const blue = { '--primary': 'blue', '--primary-foreground': 'white', '--chart-1': 'b1', '--chart-2': 'b2', '--chart-3': 'b3', '--chart-4': 'b4', '--chart-5': 'b5' };
  const rose = { '--chart-1': 'r1', '--chart-2': 'r2', '--chart-3': 'r3', '--chart-4': 'r4', '--chart-5': 'r5' };
  const subtle = lookVars(base, blue, base, 'subtle');
  assert.equal(subtle['--primary'], 'blue');
  assert.equal(subtle['--chart-1'], 'g1');
  assert.equal(subtle['--accent'], 'a0');
  const bold = lookVars(base, blue, rose, 'bold');
  assert.equal(bold['--chart-5'], 'r5');
  // The series colors follow the chart color too: change the accent (or pick the base) and every series changes.
  const blueSeries = { ...blue, '--chart-series-1': 'bs1', '--chart-series-5': 'bs5' };
  const roseSeries = { ...rose, '--chart-series-1': 'rs1', '--chart-series-5': 'rs5' };
  assert.equal(lookVars(base, blueSeries, roseSeries, 'subtle')['--chart-series-1'], 'rs1');
  assert.equal(lookVars(base, blueSeries, roseSeries, 'subtle')['--chart-series-5'], 'rs5');
  assert.equal(bold['--accent'], 'blue');
  assert.equal(bold['--accent-foreground'], 'white');
  assert.equal(chartSource({ accent: 'blue', chartColor: 'accent' }), 'blue');
  assert.equal(chartSource({ accent: 'blue', chartColor: 'base' }), 'base');
});

test('lookVars: an accent too light for a white page makes the main button ink in light mode, and the accent again in dark', () => {
  const light = { '--background': 'oklch(1 0 0)', '--foreground': 'oklch(0.145 0 0)', '--primary': 'oklch(0.205 0 0)', '--primary-foreground': 'oklch(0.985 0 0)' };
  const dark = { '--background': 'oklch(0.145 0 0)', '--foreground': 'oklch(0.985 0 0)', '--primary': 'oklch(0.922 0 0)', '--primary-foreground': 'oklch(0.205 0 0)' };
  const lime = { '--primary': 'oklch(0.841 0.238 128.85)', '--primary-foreground': 'oklch(0.274 0.072 132.109)' };
  const blue = { '--primary': 'oklch(0.488 0.243 264.376)', '--primary-foreground': 'oklch(0.97 0.014 254.604)' };
  const onWhite = lookVars(light, lime, light, 'subtle');
  assert.equal(onWhite['--iv-button'], 'oklch(0.145 0 0)');
  assert.equal(onWhite['--iv-button-foreground'], 'oklch(1 0 0)');
  assert.equal(onWhite['--primary'], lime['--primary'], 'the accent still marks state');
  assert.equal(lookVars(light, blue, light, 'subtle')['--iv-button'], undefined);
  // Dark mode must set it back: the light value would cascade into .dark and draw an ink button on a dark page.
  const limeDark = { '--primary': 'oklch(0.768 0.233 130.85)', '--primary-foreground': 'oklch(0.274 0.072 132.109)' };
  const onBlack = lookVars(dark, limeDark, dark, 'subtle');
  assert.equal(onBlack['--iv-button'], limeDark['--primary']);
  assert.equal(onBlack['--iv-button-foreground'], limeDark['--primary-foreground']);
  assert.equal(lookVars(dark, undefined, dark, 'subtle')['--iv-button'], undefined, 'no accent, nothing to reset');
});

const OLD_CODES = [CODE_1_1, PRESET_GOLDEN.code];

test('old codes are unchanged: they round-trip and every dial is at its default', () => {
  for (const code of OLD_CODES) {
    const p = decodePreset(code);
    // CODE_1_1 names maia, which now decodes to clay.
    if (code !== CODE_1_1) assert.equal(encodePreset(p), code);
    for (const [dial, values] of Object.entries(DIALS)) assert.equal(p[dial as keyof typeof DIALS], values[0]);
  }
});

test('dials round-trip, and dials at their default stay out of the code', () => {
  const p = { ...FILL_PRESET, density: 'compact', rim: 'strong' };
  assert.deepEqual(decodePreset(encodePreset(p)), p);
  const json = Buffer.from(encodePreset(FILL_PRESET).slice('ivp1_'.length), 'base64url').toString();
  for (const dial of Object.keys(DIALS)) assert.doesNotMatch(json, new RegExp(`"${dial}"`));
});

test('an unknown dial value throws with the options', () => {
  assert.throws(() => checkPreset({ ...FILL_PRESET, rim: 'max' }, full), {
    message: 'unknown rim "max" (available: default, none, subtle, strong)',
  });
});

test('a named preset from an older registry is filled with neutral values', () => {
  const old = { ...index, presets: { default: { theme: 'slate', baseColor: 'neutral', font: 'system', radius: 'default' } as never } };
  assert.equal(resolvePreset(undefined, old).accent, 'base');
});

test('the default preset is the nacre theme with the accent and font of the site', () => {
  assert.deepEqual(DEFAULT_PRESET, {
    ...FILL_PRESET,
    theme: 'nacre',
    accent: 'blue',
    font: 'atkinson-hyperlegible-next',
    radius: 'small',
  });
});

test('ambient: a dial with its own values, checked like the others', () => {
  assert.deepEqual(DIALS.ambient, ['default', 'off', 'soft', 'vivid']);
  assert.throws(() => checkPreset({ ...FILL_PRESET, ambient: 'max' }, full), {
    message: 'unknown ambient "max" (available: default, off, soft, vivid)',
  });
});

// Every retired name, and the theme that takes its place. 1.x themes and the ones cut before 2.0 shipped.
const RETIRED = {
  graphite: 'slate', vega: 'slate', nova: 'slate', midnight: 'nacre',
  maia: 'clay', rhea: 'clay', luma: 'clay', lyra: 'frame', mira: 'frame', sera: 'frame',
};

test('a code with a theme removed in 2.0 decodes to its replacement, colors and fonts kept', () => {
  assert.deepEqual(RETIRED_THEMES, RETIRED);
  const look = { ...DEFAULT_PRESET, accent: 'rose', font: 'lora', radius: 'none' };
  for (const [old, next] of Object.entries(RETIRED)) {
    const to = decodePreset(encodePreset({ ...look, theme: old }));
    assert.deepEqual([to.theme, to.accent, to.font, to.radius], [next, 'rose', 'lora', 'none'], old);
    // rhea was luma made compact.
    assert.equal(to.density, old === 'rhea' ? 'compact' : 'default', old);
  }
});

test('a replacement is never itself retired', () => {
  for (const next of Object.values(RETIRED_THEMES)) assert.equal(RETIRED_THEMES[next], undefined, next);
});

test('a removed theme by name says what replaces it', () => {
  assert.throws(() => resolvePreset('maia', index), { message: 'theme "maia" was removed in 2.0: use "clay"' });
});

test('contrast high also writes --iv-muted-keep, the muted share own themes keep', () => {
  assert.deepEqual(dialVars({ ...DEFAULT_PRESET, contrast: 'high' }, SHARED_DIALS), { '--iv-muted-keep': '0.7' });
  assert.deepEqual(dialVars({ ...DEFAULT_PRESET, contrast: 'soft' }, SHARED_DIALS), {});
});

// Dials measured against each theme's own preset: a theme's defaults (mono snappy, frame compact) are not user choices.
const dialIndex = { ...index, themes: ['slate', 'mono', 'frame'], presets: {
  default: { ...FILL_PRESET, theme: 'slate' },
  slate: { ...FILL_PRESET, theme: 'slate' },
  mono: { ...FILL_PRESET, theme: 'mono', motion: 'snappy' },
  frame: { ...FILL_PRESET, theme: 'frame', density: 'compact' },
} } satisfies RegistryIndex;

test("savedLook keeps only dials the user set: a theme's own dial defaults are not saved", () => {
  assert.equal(savedLook({ ...FILL_PRESET, theme: 'mono', motion: 'snappy' }, dialIndex), undefined);
  assert.equal(savedLook({ ...FILL_PRESET, theme: 'frame', density: 'compact' }, dialIndex), undefined);
  assert.ok(savedLook({ ...FILL_PRESET, theme: 'mono', motion: 'snappy', rim: 'strong' }, dialIndex));
});

test("withSavedDials carries only the user's dials: the new theme keeps its own defaults", () => {
  const saved = encodePreset({ ...FILL_PRESET, theme: 'mono', motion: 'snappy', rim: 'strong' });
  const slate = { ...FILL_PRESET, theme: 'slate' };
  assert.deepEqual(withSavedDials(slate, saved, dialIndex), { ...slate, rim: 'strong' });
  const mono = { ...FILL_PRESET, theme: 'mono', motion: 'snappy' };
  assert.deepEqual(withSavedDials(mono, encodePreset({ ...slate, rim: 'strong' }), dialIndex), { ...mono, rim: 'strong' });
  assert.equal(withSavedDials(mono, undefined, dialIndex), mono);
});

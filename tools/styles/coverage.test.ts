// Theme style files must cover every cn-* hook the components use, and nothing else.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { STYLES, uiHooks, themeNames } from './hooks.ts';
import { PARTS, parse } from './sync.ts';

const hooks = uiHooks();
const styleFiles = themeNames().map((n) => `theme-${n}.css`);
const parts = parse(readFileSync(PARTS, 'utf8').replaceAll('\r\n', '\n'), 0);
const owns = new Set(readdirSync('tools/styles/own').map((f) => f.replace(/\.css$/, '')));

test('at least one style file exists', () => {
  assert.ok(styleFiles.length > 0);
});

// shadcn hooks get their look from shadcn's style files; Ivorie-only hooks get it from parts.css.
test('parts.css has no rule without a hook', () => {
  assert.deepEqual(parts.filter((r) => !hooks.has(r.hook)).map((r) => r.hook), []);
});

for (const name of themeNames().filter((n) => !owns.has(n))) {
  test(`theme-${name}.css carries every parts.css rule (rerun sync.ts after editing parts.css)`, () => {
    const css = readFileSync(join(STYLES, `theme-${name}.css`), 'utf8').replaceAll('\r\n', '\n');
    const stale = parts.filter((r) => !css.includes(r.lines.map((l) => '  ' + l).join('\n'))).map((r) => r.hook);
    assert.deepEqual(stale, []);
  });
}

for (const name of styleFiles) {
  const css = readFileSync(join(STYLES, name), 'utf8');
  const rules = new Set([...css.matchAll(/\.(cn-[a-z0-9-]*[a-z0-9])\b/g)].map((m) => m[1]));

  test(`${name} has a rule for every hook`, () => {
    assert.deepEqual([...hooks].filter((h) => !rules.has(h)).sort(), []);
  });

  test(`${name} has no rule without a hook`, () => {
    assert.deepEqual([...rules].filter((r) => !hooks.has(r)).sort(), []);
  });

  test(`${name} is scoped to @layer components and .${name.slice(0, -4)} (or its 1.5 class)`, () => {
    const theme = name.slice(6, -4);
    // A renamed theme also lists its old classes (slate: .theme-graphite, .style-graphite).
    assert.match(css, new RegExp(`@layer components\\s*\\{\\s*:is\\(\\.theme-${theme}, \\.style-${theme}(, \\.(theme|style)-[a-z]+)*\\) \\{`));
  });
}

// A dark accent is a button fill: its text must read on it, and it must stand off every base color's surfaces.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { contrast, oklch } from '../styles/color.ts';

const load = (dir: string) => readdirSync(dir).map((f) => ({ name: f.slice(0, -5), ...JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) }));
const accents = load('tools/registry/accent-colors');
const bases = load('tools/registry/base-colors');
const ratio = (a: string, b: string) => contrast(oklch(a), oklch(b));

for (const { name, dark } of accents) {
  test(`${name} in dark mode: text 4.5:1 on the fill, the fill 3:1 on every base's card and sidebar`, () => {
    for (const [fill, surface] of [['--primary', '--card'], ['--sidebar-primary', '--sidebar']]) {
      const text = ratio(dark[`${fill}-foreground`], dark[fill]);
      assert.ok(text >= 4.5, `${fill}-foreground on ${fill}: ${text.toFixed(2)}`);
      for (const base of bases) {
        const edge = ratio(dark[fill], base.dark[surface]);
        assert.ok(edge >= 3, `${fill} on ${base.name} ${surface}: ${edge.toFixed(2)}`);
      }
    }
  });
}

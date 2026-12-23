// Light series read as clear mid-tones, as the dark ones do: no browns, olives or plums from the dark, grey corner.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const L_MIN = 0.48;
const C_MIN = 0.14;

test('light chart series 2 to 5 are clear mid-tones in every base and accent color', () => {
  const dull: string[] = [];
  for (const dir of ['tools/registry/base-colors', 'tools/registry/accent-colors'])
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
      const light = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')).light as Record<string, string>;
      for (const i of [2, 3, 4, 5]) {
        const [L, C] = /oklch\(([\d.]+) ([\d.]+)/.exec(light[`--chart-series-${i}`])!.slice(1).map(Number);
        if (L < L_MIN || C < C_MIN) dull.push(`${f} series-${i}: L ${L}, C ${C}`);
      }
    }
  assert.deepEqual(dull, []);
});

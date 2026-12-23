import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GROUNDS, OUT } from './grounds.ts';

test('every Home ground is up to date with its drawing (node tools/docs/grounds.ts)', () => {
  for (const [name, draw] of Object.entries(GROUNDS)) {
    assert.equal(readFileSync(`${OUT}/${name}.svg`, 'utf8'), draw(), `${name}.svg is out of date`);
  }
});

test('the grounds stay small: the hero one loads on the first screen', () => {
  for (const name of Object.keys(GROUNDS)) {
    const kb = readFileSync(`${OUT}/${name}.svg`).length / 1024;
    assert.ok(kb < 200, `${name}.svg is ${Math.round(kb)} KB`);
  }
});

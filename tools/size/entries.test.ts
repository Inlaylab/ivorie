import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { overBudget } from './entries.ts';

test('entries within budget pass', () => {
  assert.deepEqual(overBudget({ button: 1.2, chart: 41 }, { button: 2, chart: 45 }), []);
});

test('an entry over budget, without one, or a budget without an entry fails', () => {
  const errors = overBudget({ button: 2.5, chat: 1 }, { button: 2, gone: 1 });
  assert.equal(errors.length, 3);
  assert.match(errors[0], /^button: 2\.5 kB is over its 2 kB budget/);
  assert.match(errors[1], /^chat: 1\.0 kB has no budget/);
  assert.match(errors[2], /^gone: has a budget but no entry/);
});

test('the chart budget stays under 45 kB (DECISIONS: chart entry)', () => {
  const budgets = JSON.parse(readFileSync('tools/size/budgets.json', 'utf8'));
  assert.ok(budgets.chart <= 45);
});

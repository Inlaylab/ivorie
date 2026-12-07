import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diffLines, unifiedDiff } from '../src/line-diff.ts';

const ops = (a: string[], b: string[]) => diffLines(a, b).map((o) => o.t + o.s).join('|');

test('diffLines: equal, added, removed, changed', () => {
  assert.equal(ops(['a', 'b'], ['a', 'b']), ' a| b');
  assert.equal(ops(['a', 'c'], ['a', 'b', 'c']), ' a|+b| c');
  assert.equal(ops(['a', 'b', 'c'], ['a', 'c']), ' a|-b| c');
  assert.equal(ops(['a', 'b', 'c'], ['a', 'x', 'c']), ' a|-b|+x| c');
  assert.equal(ops([], ['a']), '+a');
  assert.equal(ops(['a'], []), '-a');
});

test('diffLines: keeps the longest common lines', () => {
  assert.equal(ops(['a', 'b', 'c', 'd'], ['b', 'c', 'd', 'e']), '-a| b| c| d|+e');
});

test('unifiedDiff: nothing for equal text', () => {
  assert.equal(unifiedDiff('a\n', 'a\n', 'a/x', 'b/x'), '');
});

test('unifiedDiff: one hunk with 3 lines of context', () => {
  const a = '1\n2\n3\n4\n5\n6\n7\n8\n9\n';
  const b = '1\n2\n3\n4\nfive\n6\n7\n8\n9\n';
  assert.equal(unifiedDiff(a, b, 'a/x', 'b/x'), '--- a/x\n+++ b/x\n@@ -2,7 +2,7 @@\n 2\n 3\n 4\n-5\n+five\n 6\n 7\n 8\n');
});

test('unifiedDiff: far changes make two hunks, near ones one', () => {
  const a = Array.from({ length: 20 }, (_, i) => `${i + 1}\n`).join('');
  const far = a.replace('2\n', 'two\n').replace('18\n', 'eighteen\n');
  assert.equal((unifiedDiff(a, far, 'a', 'b').match(/^@@/gm) ?? []).length, 2);
  assert.match(unifiedDiff(a, far, 'a', 'b'), /@@ -1,5 \+1,5 @@[\s\S]*@@ -15,6 \+15,6 @@/);
  const near = a.replace('2\n', 'two\n').replace('8\n', 'eight\n');
  assert.equal((unifiedDiff(a, near, 'a', 'b').match(/^@@/gm) ?? []).length, 1);
});

test('unifiedDiff: a new file and a missing end newline', () => {
  assert.equal(unifiedDiff('', 'a\nb\n', '/dev/null', 'b/x'), '--- /dev/null\n+++ b/x\n@@ -0,0 +1,2 @@\n+a\n+b\n');
  assert.equal(unifiedDiff('a\n', 'a', 'a', 'b'), '--- a\n+++ b\n@@ -1 +1 @@\n-a\n+a\n\\ No newline at end of file\n');
});

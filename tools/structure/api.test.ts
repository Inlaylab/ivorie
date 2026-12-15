// Public names stay consistent across entries. See api-audit.ts for the full list.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listEntries } from '../registry/items.ts';
import { members } from './api-audit.ts';

const all = listEntries().flatMap((e) => e.files.filter((f) => f.name.endsWith('.ts')).flatMap((f) => members(e.name, f.content)));

test('the audit reads the members of every entry', () => {
  assert.ok(all.length > 900, String(all.length));
  assert.ok(all.some((m) => m.cls === 'IvButton' && m.name === 'variant'));
});

test('ARIA inputs use the attribute name (aria-label), not the property name (ariaLabel)', () => {
  assert.deepEqual(all.filter((m) => /^aria[A-Z]/.test(m.name)).map((m) => `${m.cls}.${m.name}`), []);
});

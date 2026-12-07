import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../../../tools/registry/build.ts';
import { listLines, runList } from '../src/commands/list.ts';

let registry: string;
let cwd: string;
before(() => {
  registry = mkdtempSync(join(tmpdir(), 'ivorie-list-reg-'));
  cwd = mkdtempSync(join(tmpdir(), 'ivorie-list-app-'));
  build(registry);
});
after(() => [registry, cwd].forEach((d) => rmSync(d, { recursive: true, force: true })));

test('list: components and blocks, no themes or libs', async () => {
  const items = await runList({ cwd, registry });
  assert.ok(items.some((i) => i.name === 'button' && i.kind === 'component'));
  assert.ok(items.some((i) => i.name === 'login-01' && i.kind === 'block'));
  assert.ok(!items.some((i) => i.name === 'core' || i.name === 'slate'));
});

test('list --type block --category login: only login blocks', async () => {
  const items = await runList({ cwd, registry, type: 'block', category: 'login' });
  assert.deepEqual(
    items.map((i) => i.name),
    ['forgot-password-01', 'login-01', 'login-02', 'login-03', 'login-04', 'login-05', 'magic-link-01', 'two-factor-01', 'verify-01'],
  );
});

test('list --tag: blocks with that tag', async () => {
  const items = await runList({ cwd, registry, tag: 'chat' });
  assert.ok(items.length > 0);
  assert.ok(items.every((i) => i.tags?.includes('chat')));
});

test('list: an unknown type or category is an error that names the choices', async () => {
  await assert.rejects(runList({ cwd, registry, type: 'theme' }), /unknown type "theme": component, block/);
  await assert.rejects(runList({ cwd, registry, category: 'nope' }), /unknown category "nope": ai, dashboard, data, login, onboarding, settings, sidebar, signup/);
});

test('listLines: a section per kind, names in a column, blocks with their category', () => {
  const lines = listLines([
    { name: 'button', kind: 'component', title: 'Button', description: 'A button.' },
    { name: 'login-01', kind: 'block', title: 'Login 01', description: 'A login form.', category: 'login', tags: ['form'] },
  ]);
  assert.deepEqual(lines, ['Components (1)', '  button    A button.', '', 'Blocks (1)', '  login-01  login  A login form.']);
  assert.deepEqual(listLines([]), ['No match.']);
});

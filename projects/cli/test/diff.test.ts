import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../../../tools/registry/build.ts';
import { runAdd } from '../src/commands/add.ts';
import { diffOutput, runDiff } from '../src/commands/diff.ts';
import type { ComponentsJson } from '../src/config.ts';

const temps: string[] = [];
const temp = (name: string) => {
  const dir = mkdtempSync(join(tmpdir(), `ivorie-${name}-`));
  temps.push(dir);
  return dir;
};

let registry: string;
before(() => {
  registry = temp('diff-reg');
  build(registry);
});
after(() => temps.forEach((d) => rmSync(d, { recursive: true, force: true })));

function app(over: Partial<ComponentsJson> = {}) {
  const dir = temp('diff-app');
  cpSync('projects/cli/test/fixtures/ng-app', dir, { recursive: true });
  const config: ComponentsJson = {
    $schema: 'https://inlaylab.github.io/ivorie/schema/components.json',
    path: 'src/app/ui',
    prefix: 'iv',
    theme: 'slate',
    tailwind: { css: 'src/styles.css', baseColor: 'neutral' },
    font: 'system',
    radius: 'default',
    iconLibrary: 'lucide',
    ...over,
  };
  writeFileSync(join(dir, 'components.json'), JSON.stringify(config, null, 2));
  return dir;
}

test('a fresh copy has no changes, also with another prefix and icon library', async () => {
  const cwd = app({ prefix: 'acme', iconLibrary: 'tabler' });
  await runAdd(['button', 'login-01'], { cwd, registry, skipInstall: true });
  assert.deepEqual(await runDiff(undefined, { cwd, registry }), []);
  assert.deepEqual(await runDiff('login-01', { cwd, registry }), []);
  assert.deepEqual(diffOutput([], undefined), ['Everything is up to date.']);
  assert.deepEqual(diffOutput([], 'button'), ['button is up to date.']);
});

test('a changed file shows as a unified diff from the app copy to the registry', async () => {
  const cwd = app();
  await runAdd(['button'], { cwd, registry, skipInstall: true });
  const file = join(cwd, 'src/app/ui/button/button.ts');
  const original = readFileSync(file, 'utf8');
  writeFileSync(file, original.replace('\n', '\n// mine\n'));

  const diffs = await runDiff('button', { cwd, registry });
  assert.deepEqual(diffs.map((d) => [d.name, d.files.map((f) => f.file)]), [['button', ['src/app/ui/button/button.ts']]]);
  const out = diffOutput(diffs, 'button').join('\n');
  assert.match(out, /^--- a\/src\/app\/ui\/button\/button\.ts\n\+\+\+ b\/src\/app\/ui\/button\/button\.ts\n@@ -1,5 \+1,4 @@\n/);
  assert.match(out, /\n-\/\/ mine\n/);
});

test('with no name: lists the items with updates; a missing file counts', async () => {
  const cwd = app();
  await runAdd(['button', 'badge'], { cwd, registry, skipInstall: true });
  unlinkSync(join(cwd, 'src/app/ui/badge/badge.ts'));
  const diffs = await runDiff(undefined, { cwd, registry });
  assert.deepEqual(diffs.map((d) => d.name), ['badge']);
  assert.equal(diffs[0].files[0].local, null);
  assert.deepEqual(diffOutput(diffs, undefined), [
    'These items differ from the registry:',
    '  badge',
    '    src/app/ui/badge/badge.ts',
    '',
    'Run "ivorie diff <name>" to see the changes.',
  ]);
  assert.match(diffOutput(diffs, 'badge').join('\n'), /^--- \/dev\/null\n\+\+\+ b\/src\/app\/ui\/badge\/badge\.ts\n@@ -0,0 \+1,/);
});

test('line endings do not count as a change', async () => {
  const cwd = app();
  await runAdd(['button'], { cwd, registry, skipInstall: true });
  const file = join(cwd, 'src/app/ui/button/button.ts');
  writeFileSync(file, readFileSync(file, 'utf8').replaceAll('\n', '\r\n'));
  assert.deepEqual(await runDiff('button', { cwd, registry }), []);
});

test('an item that is not in the app, or not in the registry, is an error', async () => {
  const cwd = app();
  await assert.rejects(runDiff('button', { cwd, registry }), /"button" is not in this app: add it with "ivorie add button"/);
  await assert.rejects(runDiff('nope', { cwd, registry }), /unknown component "nope"/);
});

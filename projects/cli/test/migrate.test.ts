import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { runMigrate } from '../src/commands/migrate.ts';
import { readConfig } from '../src/config.ts';
import { decodePreset } from '../src/preset.ts';
import { build } from '../../../tools/registry/build.ts';

const CASES = 'projects/cli/test/fixtures/migrate';
const renameMap = 'tools/rename/rename-map.json';
const temps: string[] = [];
after(() => temps.forEach((d) => rmSync(d, { recursive: true, force: true })));

function tree(dir: string): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const full = join(d, e.name);
      if (e.isDirectory()) walk(full);
      else out[relative(dir, full).split('\\').join('/')] = readFileSync(full, 'utf8');
    }
  };
  walk(dir);
  return out;
}

function copy(name: string) {
  const dir = mkdtempSync(join(tmpdir(), `ivorie-migrate-${name}-`));
  temps.push(dir);
  cpSync(join(CASES, name, 'input'), dir, { recursive: true });
  return dir;
}

for (const name of readdirSync(CASES)) {
  test(`migrate: ${name}`, async () => {
    const cwd = copy(name);
    await runMigrate(['.'], { cwd, renameMap });
    assert.deepEqual(tree(cwd), tree(join(CASES, name, 'expected')));
    const again = await runMigrate(['.'], { cwd, renameMap });
    assert.deepEqual(again.written, [], 'second run changes nothing');
  });
}

test('manual notes point at the line', async () => {
  const r = await runMigrate(['.'], { cwd: copy('manual-notes'), renameMap });
  assert.deepEqual(r.notes, ['tabs.ts:2 IvTabs.setActive → select']);
});

test('dry run leaves the disk alone and lists the files', async () => {
  const cwd = copy('symbols-imports');
  const before = tree(cwd);
  const r = await runMigrate(['.'], { cwd, renameMap, dryRun: true });
  assert.deepEqual(r.written, ['app.ts']);
  assert.deepEqual(tree(cwd), before);
});

// A 1.x app: 1.5 config keys, a theme removed in 2.0, and a carousel with its own gutter.
let registry: string;
before(() => {
  registry = mkdtempSync(join(tmpdir(), 'ivorie-migrate-reg-'));
  temps.push(registry);
  build(registry);
});

function v1() {
  const dir = mkdtempSync(join(tmpdir(), 'ivorie-migrate-v1-'));
  temps.push(dir);
  cpSync('projects/cli/test/fixtures/ng-v1', dir, { recursive: true });
  return dir;
}

test('2.0: a 1.x app moves to the new theme names and carousel gutter', async () => {
  const cwd = v1();
  const read = (f: string) => readFileSync(join(cwd, f), 'utf8');
  const report = await runMigrate([], { cwd, renameMap, registry });

  const config = readConfig(cwd);
  assert.deepEqual([config.theme, config.accent, config.chartColor], ['clay', 'rose', undefined]);
  assert.equal(decodePreset(config.preset!).density, 'compact', 'rhea was compact');
  assert.match(read('src/app/ui/styles/theme.css'), /--spacing: 0\.2rem;/);
  assert.match(read('src/app/ui/styles/theme-clay.css'), /^  \.theme-clay \{$/m);
  assert.equal(read('src/app/ui/styles/style-rhea.css'), readFileSync('projects/cli/test/fixtures/ng-v1/src/app/ui/styles/style-rhea.css', 'utf8'));
  assert.match(read('src/styles.css'), /styles\/theme-clay\.css/);
  assert.match(read('src/styles.css'), /theme-overrides\.css/);
  assert.match(read('src/index.html'), /<body class="app theme-clay theme-dark">/);
  const home = read('src/app/home.html');
  assert.match(home, /<iv-carousel-content class="-mr-2 md:-mr-6">/);
  assert.match(home, /<iv-carousel-item class="basis-1\/3 pr-2 md:pr-6">/);
  assert.match(home, /<div class="-ml-2 pl-2">/, 'other elements keep their classes');
  assert.match(read('src/app/ui/carousel/carousel.ts'), /'-mr-4' : '-mb-4[\s\S]*'pr-4' : 'pb-4'/);
  assert.ok(report.notes.some((n) => n.startsWith('src/app/ui/styles/style-rhea.css is no longer used')), report.notes.join('\n'));

  const again = await runMigrate([], { cwd, renameMap, registry });
  assert.deepEqual(again.written, [], 'second run changes nothing');
});

test('2.0: a vertical carousel moves its top gutter to the bottom; a horizontal one keeps pt-', async () => {
  const cwd = mkdtempSync(join(tmpdir(), 'ivorie-migrate-vertical-'));
  temps.push(cwd);
  mkdirSync(join(cwd, 'src'));
  const slide = '<iv-carousel-content class="-mt-2"><iv-carousel-item class="pt-2">1</iv-carousel-item></iv-carousel-content>';
  writeFileSync(join(cwd, 'src/a.html'), `<iv-carousel orientation="vertical">${slide}</iv-carousel>\n<iv-carousel>${slide}</iv-carousel>\n`);
  await runMigrate([], { cwd, renameMap });
  const [vertical, horizontal] = readFileSync(join(cwd, 'src/a.html'), 'utf8').split('\n');
  assert.match(vertical, /class="-mb-2".*class="pb-2"/);
  assert.match(horizontal, /class="-mt-2".*class="pt-2"/);
});

test('2.0: the select picker label input is aria-label, in templates and in the copied part', async () => {
  const cwd = mkdtempSync(join(tmpdir(), 'ivorie-migrate-aria-'));
  temps.push(cwd);
  mkdirSync(join(cwd, 'src/select-picker'), { recursive: true });
  writeFileSync(join(cwd, 'src/a.html'), '<iv-select-picker ariaLabel="Roles" />\n<iv-select-picker [ariaLabel]="name" />\n<app-chart ariaLabel="x" />\n');
  writeFileSync(join(cwd, 'src/select-picker/select-picker.ts'), "  readonly ariaLabel = input('')\n");
  await runMigrate([], { cwd, renameMap });
  assert.equal(readFileSync(join(cwd, 'src/a.html'), 'utf8'), '<iv-select-picker aria-label="Roles" />\n<iv-select-picker [aria-label]="name" />\n<app-chart ariaLabel="x" />\n');
  assert.equal(readFileSync(join(cwd, 'src/select-picker/select-picker.ts'), 'utf8'), "  readonly ariaLabel = input('', { alias: 'aria-label' })\n");
});

test('2.0: a dry run writes nothing', async () => {
  const cwd = v1();
  const before = tree(cwd);
  const r = await runMigrate([], { cwd, renameMap, registry, dryRun: true });
  assert.ok(r.written.includes('components.json'), r.written.join());
  assert.deepEqual(tree(cwd), before);
});

test('2.0: an app on the npm package: imports and classes, no components.json needed', async () => {
  const cwd = mkdtempSync(join(tmpdir(), 'ivorie-migrate-pkg-'));
  temps.push(cwd);
  mkdirSync(join(cwd, 'src'));
  writeFileSync(join(cwd, 'src/styles.css'), '@import "@inlaylab/ivorie/styles/style-graphite.css";\n@import "@inlaylab/ivorie/styles/theme-maia.css";\n');
  writeFileSync(join(cwd, 'src/index.html'), '<body class="style-nova theme-maia"></body>\n');
  await runMigrate([], { cwd, renameMap });
  assert.equal(readFileSync(join(cwd, 'src/styles.css'), 'utf8'), '@import "@inlaylab/ivorie/styles/theme-slate.css";\n@import "@inlaylab/ivorie/styles/theme-clay.css";\n');
  assert.equal(readFileSync(join(cwd, 'src/index.html'), 'utf8'), '<body class="theme-slate theme-clay"></body>\n');
});

test('2.0: an app on a removed theme gets the file of a replacement that 1.x never shipped', async () => {
  const cwd = v1();
  const config = join(cwd, 'components.json');
  const value = JSON.parse(readFileSync(config, 'utf8'));
  writeFileSync(config, JSON.stringify({ ...value, style: 'sera' }));
  await runMigrate([], { cwd, renameMap, registry });
  assert.equal(readConfig(cwd).theme, 'frame');
  assert.match(readFileSync(join(cwd, 'src/app/ui/styles/theme-frame.css'), 'utf8'), /^  \.theme-frame \{$/m);
});

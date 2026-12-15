import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../../../tools/registry/build.ts';
import { runCreate } from '../src/commands/create.ts';

const temps: string[] = [];
const temp = () => {
  const dir = mkdtempSync(join(tmpdir(), 'ivorie-create-'));
  temps.push(dir);
  return dir;
};
let registry: string;
before(() => {
  registry = temp();
  build(registry);
});
after(() => temps.forEach((d) => rmSync(d, { recursive: true, force: true })));

const read = (dir: string, file: string) => readFileSync(join(dir, file), 'utf8');
const create = (cwd: string, dir: string, template = 'ai-chat') => runCreate(dir, { cwd, registry, template, skipInstall: true });

test('writes a standalone app with the parts copied in', async () => {
  const cwd = temp();
  const report = await create(cwd, 'My Chat');
  const app = join(cwd, 'My Chat');

  const pkg = JSON.parse(read(app, 'package.json'));
  assert.equal(pkg.name, 'my-chat');
  for (const file of ['angular.json', 'tsconfig.json', 'tsconfig.app.json', '.postcssrc.json', '.gitignore', 'components.json']) {
    assert.ok(existsSync(join(app, file)), file);
  }
  assert.equal(JSON.parse(read(app, 'components.json')).theme, 'nacre');
  assert.match(read(app, 'src/styles.css'), /theme-nacre\.css/);
  assert.doesNotMatch(read(app, 'src/styles.css'), /projects\/ui/);
  assert.match(read(app, 'src/index.html'), /<body class="theme-nacre">/);

  const sources = readdirSync(join(app, 'src/app')).filter((f) => f.endsWith('.ts'));
  assert.ok(sources.includes('chat-page.ts'));
  assert.ok(!sources.some((f) => f.endsWith('.spec.ts')));
  for (const file of sources) assert.doesNotMatch(read(app, `src/app/${file}`), /@inlaylab\/ivorie/, file);
  assert.match(read(app, 'src/app/chat-page.ts'), /from '\.\/ui\/model-picker\/public-api'/);
  assert.ok(existsSync(join(app, 'src/app/ui/model-picker/public-api.ts')));

  // package.json already lists everything the parts need: only `npm install` is left to do.
  assert.deepEqual(report.notes.filter((n) => /^npm (install|add) /.test(n)), []);
});

for (const template of ['dashboard', 'landing']) {
  test(`${template}: a standalone app in the default theme`, async () => {
    const cwd = temp();
    const report = await create(cwd, 'app', template);
    const app = join(cwd, 'app');
    assert.equal(JSON.parse(read(app, 'components.json')).theme, 'nacre');
    assert.match(read(app, 'src/index.html'), /<body class="theme-nacre">/);
    const files = (readdirSync(join(app, 'src'), { recursive: true }) as string[]).filter((f) => f.endsWith('.ts'));
    assert.ok(!files.some((f) => f.endsWith('.spec.ts')));
    for (const file of files) assert.doesNotMatch(read(app, `src/${file}`), /from '@inlaylab\/ivorie/, file);
    assert.deepEqual(report.notes.filter((n) => /^npm (install|add) /.test(n)), []);
  });
}

test('landing: brings its Markdown and the script that builds it', async () => {
  const cwd = temp();
  await create(cwd, 'app', 'landing');
  const app = join(cwd, 'app');
  const pkg = JSON.parse(read(app, 'package.json'));
  assert.equal(pkg.scripts.prebuild, 'npm run content');
  assert.ok(pkg.devDependencies.marked);
  for (const file of ['build.mjs', 'changelog.md', 'blog/rollbacks.md']) assert.ok(existsSync(join(app, 'src/content', file)), file);
});

test('the versions match the workspace', async () => {
  const cwd = temp();
  const root = JSON.parse(readFileSync('package.json', 'utf8'));
  const all = { ...root.dependencies, ...root.devDependencies };
  for (const template of ['ai-chat', 'dashboard', 'landing']) {
    await create(cwd, template, template);
    const pkg = JSON.parse(read(join(cwd, template), 'package.json'));
    for (const [name, range] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
      if (name in all) assert.equal(range, all[name], name);
    }
  }
});

test('refuses a folder with files in it, and an unknown template', async () => {
  const cwd = temp();
  writeFileSync(join(cwd, 'keep.txt'), 'mine');
  await assert.rejects(create(cwd, '.'), /not empty/);
  assert.deepEqual(readdirSync(cwd), ['keep.txt']);
  await assert.rejects(create(cwd, 'x', 'nope'), /unknown template "nope"/);
  await assert.rejects(create(cwd, ''), /name a folder/);
  assert.deepEqual(readdirSync(cwd), ['keep.txt']);
});

test('a failed step removes the half-made app, so the same command can run again', async () => {
  const cwd = temp();
  const missing = join(cwd, 'no-registry');
  await assert.rejects(runCreate('my-app', { cwd, registry: missing, template: 'ai-chat', skipInstall: true }));
  assert.equal(existsSync(join(cwd, 'my-app')), false);
});

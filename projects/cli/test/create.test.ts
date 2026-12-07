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
  assert.equal(JSON.parse(read(app, 'components.json')).theme, 'pearl');
  assert.match(read(app, 'src/styles.css'), /theme-pearl\.css/);
  assert.doesNotMatch(read(app, 'src/styles.css'), /projects\/ui/);
  assert.match(read(app, 'src/index.html'), /<body class="theme-pearl">/);

  const sources = readdirSync(join(app, 'src/app')).filter((f) => f.endsWith('.ts'));
  assert.ok(sources.includes('chat-page.ts'));
  assert.ok(!sources.some((f) => f.endsWith('.spec.ts')));
  for (const file of sources) assert.doesNotMatch(read(app, `src/app/${file}`), /@inlaylab\/ivorie/, file);
  assert.match(read(app, 'src/app/chat-page.ts'), /from '\.\/ui\/model-picker\/public-api'/);
  assert.ok(existsSync(join(app, 'src/app/ui/model-picker/public-api.ts')));

  // package.json already lists everything the parts need: only `npm install` is left to do.
  assert.deepEqual(report.notes.filter((n) => /^npm (install|add) /.test(n)), []);
});

test('the versions match the workspace', async () => {
  const cwd = temp();
  await create(cwd, 'app');
  const root = JSON.parse(readFileSync('package.json', 'utf8'));
  const all = { ...root.dependencies, ...root.devDependencies };
  const pkg = JSON.parse(read(join(cwd, 'app'), 'package.json'));
  for (const [name, range] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
    if (name in all) assert.equal(range, all[name], name);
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

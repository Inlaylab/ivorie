import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { appendFileSync, cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from '../../../tools/registry/build.ts';
import { blockMeta, listBlocks } from '../../../tools/registry/items.ts';
import { BLOCK_CATEGORIES } from '../src/registry.ts';
import type { ComponentsJson } from '../src/config.ts';
import { docsForApp } from '../src/mcp.ts';
import { AGENT_RUNS } from '../../../apps/docs/src/app/pages/home-agent-runs.ts';
import { MODERN, startMcp } from './mcp-client.ts';

const temps: string[] = [];
const temp = (name: string) => {
  const dir = mkdtempSync(join(tmpdir(), `ivorie-${name}-`));
  temps.push(dir);
  return dir;
};
let registry: string;
before(() => {
  registry = temp('mcp-reg');
  build(registry);
});
after(() => temps.forEach((d) => rmSync(d, { recursive: true, force: true })));

const config = (over: Partial<ComponentsJson> = {}): ComponentsJson => ({
  $schema: 'https://inlaylab.github.io/ivorie/schema/components.json',
  path: 'src/app/ui',
  prefix: 'iv',
  theme: 'slate',
  tailwind: { css: 'src/styles.css', baseColor: 'neutral' },
  font: 'system',
  radius: 'default',
  iconLibrary: 'lucide',
  ...over,
});
function app(over: Partial<ComponentsJson> | null = {}) {
  const dir = temp('mcp-app');
  cpSync('projects/cli/test/fixtures/ng-app', dir, { recursive: true });
  if (over) writeFileSync(join(dir, 'components.json'), JSON.stringify(config(over)));
  return dir;
}
const start = (cwd: string, reg = registry) => startMcp([resolve('projects/cli/src/index.ts'), 'mcp', '--registry', reg], cwd);

const MD = "# Button\n\nImport: `@inlaylab/ivorie/button`\n\n```ts\nimport { IvButton } from '@inlaylab/ivorie/button';\nimport { IvSelectPicker } from '@inlaylab/ivorie/extras/select-picker';\nimport { lucideHouse } from '@ng-icons/lucide';\n```\n\n`<button ivButton>` and `<iv-tabs>`. Run `npx ivorie add button`.\n";

test('docsForApp: an app without components.json uses the npm package, so the docs stay', () => {
  assert.equal(docsForApp(MD, null), MD);
});

test('docsForApp: imports, prefix and icons of the app', () => {
  const md = docsForApp(MD, config({ prefix: 'acme', iconLibrary: 'tabler' }));
  assert.ok(md.startsWith('Import paths are relative to src/app. Adjust them to your file.\n\n# Button'));
  assert.ok(md.includes('Import: `./ui/button/public-api`'));
  assert.ok(md.includes("import { AcmeButton } from './ui/button/public-api';"));
  assert.ok(md.includes("import { AcmeSelectPicker } from './ui/select-picker/public-api';"));
  assert.match(md, /import \{ tabler\w+ \} from '@ng-icons\/tabler-icons';/);
  assert.ok(md.includes('`<button acmeButton>` and `<acme-tabs>`. Run `npx ivorie add button`.'));
});

test('docsForApp: another path', () => {
  const md = docsForApp(MD, config({ path: 'projects/shop/src/lib/kit' }));
  assert.ok(md.startsWith('Import paths are relative to projects/shop/src/lib.'));
  assert.ok(md.includes("'./kit/button/public-api'"));
});

const TOOLS = ['add_components', 'get_component_docs', 'list_components'];

test('a 2025 client: initialize, then three tools', async () => {
  const c = await start(app()).legacy();
  assert.deepEqual((await c.request('tools/list')).tools.map((t: { name: string }) => t.name).sort(), TOOLS);
  assert.equal(await c.close(), 0);
});

test('a 2026-07-28 client: server/discover, then three tools', async () => {
  const c = start(app());
  const found = await c.request('server/discover', { _meta: MODERN });
  assert.deepEqual(found.supportedVersions, ['2026-07-28']);
  assert.equal(found._meta['io.modelcontextprotocol/serverInfo'].name, 'ivorie');
  assert.deepEqual((await c.request('tools/list', { _meta: MODERN })).tools.map((t: { name: string }) => t.name).sort(), TOOLS);
  assert.equal(await c.close(), 0);
});

test('list_components filters by text and kind', async () => {
  const c = await start(app()).legacy();
  const all = await c.call('list_components', {});
  assert.match(all.text, /^button \(component\): A styled button/m);
  assert.match(all.text, /^login-01 \(block\): /m);
  assert.doesNotMatch(all.text, /^theme-(?!switcher)|^font-/m);
  const some = await c.call('list_components', { query: 'BUTTON', kind: 'component' });
  assert.match(some.text, /^button \(component\)/m);
  assert.doesNotMatch(some.text, /^accordion|\(block\)/m);
  assert.match((await c.call('list_components', { query: 'zzz' })).text, /no match/i);
  const ai = await c.call('list_components', { category: 'ai' });
  assert.match(ai.text, /^chat-02 \(block\)/m);
  assert.doesNotMatch(ai.text, /^login-01|\(component\)/m);
  assert.match((await c.call('list_components', { query: 'approval' })).text, /^agent-01 \(block\)/m);
  await c.close();
});

test('the category text names every category the blocks have', async () => {
  const real = [...new Set(listBlocks().map((b) => blockMeta(b).category))].sort();
  assert.deepEqual([...BLOCK_CATEGORIES], real);
  const c = await start(app()).legacy();
  const { tools } = await c.request('tools/list');
  const text = tools.find((t: { name: string }) => t.name === 'list_components').inputSchema.properties.category.description;
  for (const name of real) assert.ok(text.includes(name), name);
  await c.close();
});

test('get_component_docs: a component, a guide, a block; an unknown name is an error', async () => {
  const c = await start(app({ prefix: 'acme' })).legacy();
  assert.match((await c.call('get_component_docs', { name: 'button' })).text, /<button acmeButton>/);
  assert.match((await c.call('get_component_docs', { name: 'theming' })).text, /# Theming/);
  const block = await c.call('get_component_docs', { name: 'login-01' });
  assert.match(block.text, /npx ivorie add login-01[\s\S]*```ts[\s\S]*'\.\/ui\/button\/public-api'/);
  const bad = await c.call('get_component_docs', { name: 'buton' });
  assert.ok(bad.isError);
  assert.match(bad.text, /no docs for "buton"/);
  await c.close();
});

test('add_components copies files and returns the install command, never installs', async () => {
  const cwd = app();
  const c = await start(cwd).legacy();
  const r = await c.call('add_components', { names: ['button'] });
  assert.ok(!r.isError, r.text);
  assert.ok(existsSync(join(cwd, 'src/app/ui/button/button.ts')));
  assert.match(r.text, /^note {2}npm install .*class-variance-authority/m);
  assert.ok(!existsSync(join(cwd, 'node_modules')));
  assert.deepEqual(c.noise, [], 'stdout carries only JSON-RPC');
  await c.close();
});

test('add_components keeps a file the user changed', async () => {
  const cwd = app();
  const c = await start(cwd).legacy();
  await c.call('add_components', { names: ['button'] });
  const file = join(cwd, 'src/app/ui/button/button.ts');
  appendFileSync(file, '// mine\n');
  const r = await c.call('add_components', { names: ['button'] });
  assert.match(r.text, /skipped {2}src\/app\/ui\/button\/button\.ts: modified/);
  assert.match(readFileSync(file, 'utf8'), /\/\/ mine\n$/);
  await c.close();
});

test('add_components: a wrong name, no names and no components.json are errors', async () => {
  const c = await start(app()).legacy();
  const bad = await c.call('add_components', { names: ['buton'] });
  assert.ok(bad.isError);
  assert.match(bad.text, /button/);
  assert.ok((await c.call('add_components', { names: [] })).isError);
  await c.close();
  const none = await start(app(null)).legacy();
  const r = await none.call('add_components', { names: ['button'] });
  assert.ok(r.isError);
  assert.match(r.text, /run "ivorie init"/);
  // The npm package user can still read the docs.
  assert.match((await none.call('get_component_docs', { name: 'button' })).text, /'@inlaylab\/ivorie\/button'/);
  await none.close();
});

test('a registry without docs: docs are an error, list and add still work', async () => {
  const old = temp('mcp-reg16');
  cpSync(registry, old, { recursive: true });
  rmSync(join(old, 'docs'), { recursive: true });
  const c = await start(app(), old).legacy();
  assert.match((await c.call('get_component_docs', { name: 'button' })).text, /before 1\.7/);
  assert.match((await c.call('list_components', {})).text, /^button/m);
  assert.ok(!(await c.call('add_components', { names: ['button'] })).isError);
  await c.close();
});

test('docsForApp: icon sets and theme files of the copied app', () => {
  const src = "import { COMPONENT_ICONS } from '@inlaylab/ivorie/icons/tabler';\n@import \"@inlaylab/ivorie/styles/theme.css\";\n";
  const md = docsForApp(src, config({ path: 'src/kit' }));
  assert.ok(md.includes("from './kit/icons-tabler/public-api'"));
  assert.ok(md.includes('@import "./kit/styles/theme.css";'));
});

test('docsForApp: the prefix rewrite leaves the path alone', () => {
  const md = docsForApp(MD, config({ path: 'src/app/iv-kit', prefix: 'acme' }));
  assert.ok(md.includes("import { AcmeButton } from './iv-kit/button/public-api';"));
});

test('docsForApp: no real page keeps an import from the package', () => {
  for (const f of readdirSync(join(registry, 'docs'))) {
    const md = docsForApp(readFileSync(join(registry, 'docs', f), 'utf8'), config({ prefix: 'acme', iconLibrary: 'tabler' }));
    assert.doesNotMatch(md, /(?:from|@import) ["']@inlaylab/, f);
  }
});

// The home page replays these calls as real ones, so they have to be real.
for (const run of AGENT_RUNS) {
  test(`the home demo "${run.id}": the server returns what the page shows`, async () => {
    const c = start(app({ theme: 'nacre' }));
    await c.legacy();
    for (const call of run.calls) {
      const reply = await c.call(call.tool, call.args);
      assert.equal(reply.isError, false, reply.text);
      const lines = reply.text.split('\n');
      for (const line of call.result.split('\n')) assert.ok(lines.includes(line), `${call.tool}: no line "${line}"`);
      if (call.tool === 'add_components') {
        const wrote = lines.filter((l) => l.startsWith('wrote ')).length;
        assert.ok(run.done.includes(`${wrote} files`), `the server wrote ${wrote} files`);
      }
    }
    await c.close();
  });
}

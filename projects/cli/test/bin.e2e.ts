// Runs the compiled CLI. Needs `node tools/cli/build.ts` first (check step build-cli).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { startMcp } from './mcp-client.ts';

const BIN = resolve('dist/cli/index.js');
const run = (args: string[], cwd = process.cwd()) =>
  spawnSync(process.execPath, [BIN, ...args], { cwd, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });

test('--version prints the package version', () => {
  const r = run(['--version']);
  assert.equal(r.status, 0);
  assert.equal(r.stdout.trim(), JSON.parse(readFileSync('projects/cli/package.json', 'utf8')).version);
});

test('--help lists the commands', () => {
  const r = run(['--help']);
  assert.equal(r.status, 0);
  for (const c of ['init', 'add', 'list', 'diff', 'apply', 'migrate', 'mcp']) assert.match(r.stdout, new RegExp(`^  ${c}\\b`, 'm'));
});

test('an unknown command exits 1 with help', () => {
  const r = run(['nope']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /unknown command "nope"/);
});

test('add without components.json fails with a hint', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ivorie-bin-'));
  try {
    const r = run(['add', 'button'], dir);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /error: components\.json not found — run "ivorie init"/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('apply without a theme fails with a hint', () => {
  const r = run(['apply']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /error: apply needs a theme name or an ivp1_ code/);
});

test('mcp: the bundled server lists components and reads their docs', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ivorie-bin-'));
  try {
    const c = await startMcp([BIN, 'mcp'], dir).legacy();
    assert.match((await c.call('list_components', { query: 'button' })).text, /^button \(component\)/m);
    assert.match((await c.call('get_component_docs', { name: 'button' })).text, /^# Button/);
    assert.deepEqual(c.noise, []);
    assert.equal(await c.close(), 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the MCP SDK is bundled, loaded only by mcp, with its licenses', () => {
  // The server module (and the SDK in it) loads only for `ivorie mcp`; `mcp init` is plain file writing.
  assert.doesNotMatch(readFileSync(BIN, 'utf8'), /^import .*["']\.\/mcp\.js["']/m);
  const bundle = readFileSync(resolve('dist/cli/mcp.js'), 'utf8');
  assert.doesNotMatch(bundle, /(?:from|import)\s*["']@modelcontextprotocol/);
  const licenses = readFileSync(resolve('dist/cli/THIRD-PARTY-LICENSES.txt'), 'utf8');
  for (const pkg of ['@modelcontextprotocol/server', '@modelcontextprotocol/core', 'zod', 'ajv', 'fast-uri']) {
    assert.match(licenses, new RegExp(`^## ${pkg} \\d`, 'm'), pkg);
  }
});

test('mcp with an unknown word fails, and does not start the server', () => {
  const r = run(['mcp', 'int']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /unknown mcp command "int"/);
});

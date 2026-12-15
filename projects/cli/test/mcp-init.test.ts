import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MCP_CLIENTS, runMcpInit } from '../src/commands/mcp-init.ts';

const temps: string[] = [];
const app = () => {
  const dir = mkdtempSync(join(tmpdir(), 'ivorie-mcp-init-'));
  temps.push(dir);
  return dir;
};
after(() => temps.forEach((d) => rmSync(d, { recursive: true, force: true })));
const read = (dir: string, file: string) => readFileSync(join(dir, file), 'utf8');
const SERVER = { command: 'npx', args: ['-y', 'ivorie@latest', 'mcp'] };

test('claude, cursor and vscode: the project file the MCP page shows', () => {
  for (const [client, file, key] of [
    ['claude', '.mcp.json', 'mcpServers'],
    ['cursor', '.cursor/mcp.json', 'mcpServers'],
    ['vscode', '.vscode/mcp.json', 'servers'],
  ] as const) {
    const cwd = app();
    assert.deepEqual(runMcpInit(cwd, client), { file, changed: true });
    assert.deepEqual(JSON.parse(read(cwd, file)), { [key]: { ivorie: SERVER } });
  }
});

test('opencode: a local command with the schema', () => {
  const cwd = app();
  runMcpInit(cwd, 'opencode');
  assert.deepEqual(JSON.parse(read(cwd, 'opencode.json')), {
    $schema: 'https://opencode.ai/config.json',
    mcp: { ivorie: { type: 'local', command: ['npx', '-y', 'ivorie@latest', 'mcp'], enabled: true } },
  });
});

test('codex: a TOML table, added after what the file has', () => {
  const cwd = app();
  mkdirSync(join(cwd, '.codex'));
  writeFileSync(join(cwd, '.codex/config.toml'), 'model = "o4"\n');
  runMcpInit(cwd, 'codex');
  assert.equal(read(cwd, '.codex/config.toml'), 'model = "o4"\n\n[mcp_servers.ivorie]\ncommand = "npx"\nargs = ["-y", "ivorie@latest", "mcp"]\n');
  assert.deepEqual(runMcpInit(cwd, 'codex'), { file: '.codex/config.toml', changed: false });
});

test('keeps the servers and keys a file already has', () => {
  const cwd = app();
  writeFileSync(join(cwd, '.mcp.json'), JSON.stringify({ mcpServers: { other: { command: 'x' } }, extra: 1 }));
  runMcpInit(cwd, 'claude');
  assert.deepEqual(JSON.parse(read(cwd, '.mcp.json')), { mcpServers: { other: { command: 'x' }, ivorie: SERVER }, extra: 1 });
});

test('an ivorie entry already there is left as it is', () => {
  const cwd = app();
  const own = JSON.stringify({ mcpServers: { ivorie: { command: 'cmd', args: ['/c', 'npx', 'ivorie', 'mcp'] } } });
  writeFileSync(join(cwd, '.mcp.json'), own);
  assert.deepEqual(runMcpInit(cwd, 'claude'), { file: '.mcp.json', changed: false });
  assert.equal(read(cwd, '.mcp.json'), own);
});

test('a file that is not JSON stops with its name and is not touched', () => {
  const cwd = app();
  writeFileSync(join(cwd, '.mcp.json'), '{ broken');
  assert.throws(() => runMcpInit(cwd, 'claude'), /\.mcp\.json is not valid JSON/);
  assert.equal(read(cwd, '.mcp.json'), '{ broken');
});

test('an unknown client names the five', () => {
  assert.throws(() => runMcpInit(app(), 'zed'), { message: 'unknown client "zed" (available: claude, cursor, vscode, codex, opencode)' });
  assert.deepEqual(Object.keys(MCP_CLIENTS), ['claude', 'cursor', 'vscode', 'codex', 'opencode']);
});

test('a file that is not a JSON object is left alone', () => {
  for (const body of ['null', '[]', '{"mcpServers": "x"}']) {
    const cwd = app();
    writeFileSync(join(cwd, '.mcp.json'), body);
    assert.throws(() => runMcpInit(cwd, 'claude'), /add ivorie by hand/);
    assert.equal(read(cwd, '.mcp.json'), body);
  }
});

test('a file with comments says so', () => {
  const cwd = app();
  mkdirSync(join(cwd, '.vscode'));
  writeFileSync(join(cwd, '.vscode/mcp.json'), '// my servers\n{ "servers": {} }');
  assert.throws(() => runMcpInit(cwd, 'vscode'), /comments/);
});

test('dry run reports the change and writes nothing', () => {
  const cwd = app();
  assert.deepEqual(runMcpInit(cwd, 'cursor', { dryRun: true }), { file: '.cursor/mcp.json', changed: true });
  assert.throws(() => read(cwd, '.cursor/mcp.json'), /ENOENT/);
});

test('codex: a quoted ivorie table counts as already set; a sub-table alone does not', () => {
  const cwd = app();
  mkdirSync(join(cwd, '.codex'));
  writeFileSync(join(cwd, '.codex/config.toml'), '[mcp_servers."ivorie"]\ncommand = "npx"\n');
  assert.deepEqual(runMcpInit(cwd, 'codex'), { file: '.codex/config.toml', changed: false });
  writeFileSync(join(cwd, '.codex/config.toml'), '[mcp_servers.ivorie.env]\nA = "1"\n');
  assert.equal(runMcpInit(cwd, 'codex').changed, true);
  assert.match(read(cwd, '.codex/config.toml'), /^\[mcp_servers\.ivorie\]$/m);
});

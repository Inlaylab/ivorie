// ivorie mcp init: writes the project config an AI tool reads to start `ivorie mcp`, as /docs/mcp shows it.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ARGS = ['-y', 'ivorie@latest', 'mcp'];
const SERVER = { command: 'npx', args: ARGS };

interface JsonClient {
  file: string;
  /** The object in the file that holds the servers, by name. */
  key: string;
  server: object;
  /** Keys a new file starts with. */
  start?: object;
}

/** Per AI tool: its project config file and the entry for ivorie. Codex reads TOML. */
export const MCP_CLIENTS: Record<string, JsonClient | { file: string; toml: string }> = {
  claude: { file: '.mcp.json', key: 'mcpServers', server: SERVER },
  cursor: { file: '.cursor/mcp.json', key: 'mcpServers', server: SERVER },
  vscode: { file: '.vscode/mcp.json', key: 'servers', server: SERVER },
  codex: {
    file: '.codex/config.toml',
    toml: `[mcp_servers.ivorie]\ncommand = "npx"\nargs = [${ARGS.map((a) => `"${a}"`).join(', ')}]\n`,
  },
  opencode: {
    file: 'opencode.json',
    key: 'mcp',
    server: { type: 'local', command: ['npx', ...ARGS], enabled: true },
    start: { $schema: 'https://opencode.ai/config.json' },
  },
};

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Adds ivorie to the client's config and keeps everything else in it. An ivorie entry already there stays as it is.
 * With dryRun it reports the change and writes nothing.
 */
export function runMcpInit(cwd: string, client: string, opts: { dryRun?: boolean } = {}): { file: string; changed: boolean } {
  const c = Object.hasOwn(MCP_CLIENTS, client) ? MCP_CLIENTS[client] : undefined;
  if (!c) throw new Error(`unknown client "${client}" (available: ${Object.keys(MCP_CLIENTS).join(', ')})`);
  const path = join(cwd, c.file);
  const text = existsSync(path) ? readFileSync(path, 'utf8') : undefined;
  let next: string | undefined;
  if ('toml' in c) {
    // The table header, bare or quoted; a sub-table such as [mcp_servers.ivorie.env] alone does not count.
    if (!/^\s*\[\s*mcp_servers\s*\.\s*(?:ivorie|"ivorie"|'ivorie')\s*\]/m.test(text ?? '')) next = text?.trim() ? `${text.trimEnd()}\n\n${c.toml}` : c.toml;
  } else {
    // Never overwrite a file we cannot read: it may hold the user's other servers.
    const refuse = (why: string) => new Error(`${c.file} ${why}: fix it, or add ivorie by hand (see /docs/mcp)`);
    let json: unknown;
    try {
      json = text?.trim() ? JSON.parse(text) : { ...c.start };
    } catch {
      throw refuse('is not valid JSON (comments are not supported)');
    }
    const servers = isObject(json) ? (json[c.key] ?? {}) : undefined;
    if (!isObject(json) || !isObject(servers)) throw refuse(`is not a JSON object with "${c.key}" as an object`);
    if (!servers['ivorie']) {
      json[c.key] = { ...servers, ivorie: c.server };
      next = JSON.stringify(json, null, 2) + '\n';
    }
  }
  if (next === undefined) return { file: c.file, changed: false };
  if (opts.dryRun) return { file: c.file, changed: true };
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, next);
  return { file: c.file, changed: true };
}

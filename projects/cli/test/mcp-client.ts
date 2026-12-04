// A small MCP client for tests and the CLI smoke: newline-delimited JSON-RPC over a child process.
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';

const CLIENT = { name: 'test', version: '1' };
/** The `_meta` every 2026-07-28 request carries. */
export const MODERN = {
  'io.modelcontextprotocol/protocolVersion': '2026-07-28',
  'io.modelcontextprotocol/clientCapabilities': {},
  'io.modelcontextprotocol/clientInfo': CLIENT,
};

export function startMcp(args: string[], cwd: string) {
  const child = spawn(process.execPath, args, { cwd, stdio: ['pipe', 'pipe', 'inherit'] });
  const waiting = new Map<number, { resolve: (v: any) => void; reject: (e: Error) => void }>();
  /** Lines on stdout that are not JSON. */
  const noise: string[] = [];
  let id = 0;
  createInterface({ input: child.stdout }).on('line', (line) => {
    let msg: any;
    try {
      msg = JSON.parse(line);
    } catch {
      return void noise.push(line);
    }
    const w = waiting.get(msg.id);
    waiting.delete(msg.id);
    if (msg.error) w?.reject(new Error(`${msg.error.code}: ${msg.error.message}`));
    else w?.resolve(msg.result);
  });
  const exit = new Promise<number | null>((resolve) =>
    child.on('exit', (code) => {
      for (const w of waiting.values()) w.reject(new Error(`the server exited (${code})`));
      resolve(code);
    }),
  );
  const send = (msg: object) => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...msg }) + '\n');
  const request = (method: string, params: object = {}): Promise<any> =>
    new Promise((resolve, reject) => {
      waiting.set(++id, { resolve, reject });
      send({ id, method, params });
    });

  const client = {
    noise,
    request,
    /** The 2025 handshake. */
    async legacy() {
      await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: CLIENT });
      send({ method: 'notifications/initialized' });
      return client;
    },
    async call(name: string, args: object): Promise<{ text: string; isError: boolean }> {
      const r = await request('tools/call', { name, arguments: args });
      return { text: r.content.map((c: { text: string }) => c.text).join('\n'), isError: r.isError === true };
    },
    /** Closes stdin, as a client does; gives the exit code. */
    close: () => {
      child.stdin.end();
      return exit;
    },
  };
  return client;
}

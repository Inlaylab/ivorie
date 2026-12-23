// ivorie mcp: an MCP server over stdio, so AI tools list components, read their docs and add them.
// tools/cli/build.ts bundles this file with the MCP SDK, so the CLI has no runtime dependencies.
import { existsSync } from 'node:fs';
import { join, posix } from 'node:path';
import { McpServer, fromJsonSchema, type CallToolResult } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { runAdd } from './commands/add.ts';
import { createIconMigrator } from './commands/migrate-icons.ts';
import { CONFIG_FILE, readConfig, type ComponentsJson } from './config.ts';
import { reportLines } from './log.ts';
import { rewritePrefix } from './prefix.ts';
import { BLOCK_CATEGORIES, bundledRegistry, openRegistry } from './registry.ts';

/** Docs in the app's own terms: its import paths, selector prefix and icon library. No config: the app uses the npm package. */
export function docsForApp(md: string, config: ComponentsJson | null): string {
  if (!config) return md;
  const [base, ui] = [posix.dirname(config.path), posix.basename(config.path)];
  // The prefix first: the app's path is not Ivorie code.
  let out = rewritePrefix(md, config.prefix);
  if (config.iconLibrary !== 'lucide') out = createIconMigrator('lucide', config.iconLibrary)(out);
  out = out
    .replace(/(['`])@inlaylab\/ivorie\/(?:extras\/)?([a-z-]+)\1/g, `$1./${ui}/$2/public-api$1`)
    .replace(/'@inlaylab\/ivorie\/icons\/([a-z]+)'/g, `'./${ui}/icons-$1/public-api'`)
    .replace(/"@inlaylab\/ivorie\/styles\//g, `"./${ui}/styles/`);
  return `Import paths are relative to ${base}. Adjust them to your file.\n\n${out}`;
}

const text = (t: string): CallToolResult => ({ content: [{ type: 'text', text: t }] });

export function createServer(cwd: string, version: string, registry?: string): McpServer {
  const server = new McpServer({ name: 'ivorie', version }, { capabilities: { tools: { listChanged: false } } });
  // Read per call: the user can run init or change components.json while the server runs.
  const config = () => (existsSync(join(cwd, CONFIG_FILE)) ? readConfig(cwd) : null);
  const open = () => openRegistry(registry ?? config()?.registry ?? bundledRegistry());

  server.registerTool(
    'list_components',
    {
      description: 'List the Ivorie Angular components and blocks, with a description of each.',
      inputSchema: fromJsonSchema<{ query?: string; kind?: 'component' | 'block'; category?: string }>({
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Only items whose name, title, description or tags contain this text.' },
          kind: { type: 'string', enum: ['component', 'block'] },
          category: { type: 'string', description: `Only blocks of this category: ${BLOCK_CATEGORIES.join(', ')}.` },
        },
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ query = '', kind, category }) => {
      const q = query.toLowerCase();
      const items = (await open().list()).filter(
        (i) =>
          (!kind || i.kind === kind) &&
          (!category || i.category === category) &&
          `${i.name} ${i.title} ${i.description} ${i.tags?.join(' ') ?? ''}`.toLowerCase().includes(q),
      );
      return text(items.map((i) => `${i.name} (${i.kind}): ${i.description}`).join('\n') || 'No match. Call list_components without a query to see everything.');
    },
  );

  server.registerTool(
    'get_component_docs',
    {
      description:
        "The docs of a component (usage, examples, API, accessibility), the source of a block, or a guide (installation, theming, cli, forms, server-rendering, accessibility). Imports and selectors match this app's components.json.",
      inputSchema: fromJsonSchema<{ name: string }>({
        type: 'object',
        properties: { name: { type: 'string', description: 'For example button, login-01 or theming.' } },
        required: ['name'],
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ name }) => {
      const reg = open();
      if (!(await reg.list()).some((i) => i.name === name && i.kind === 'block')) return text(docsForApp(await reg.doc(name), config()));
      const { title, description, files } = await reg.item(name);
      const sources = (files ?? []).map((f) => `## ${f.path}\n\n\`\`\`ts\n${f.content.trimEnd()}\n\`\`\``);
      return text(docsForApp([`# ${title}`, `> ${description}`, `Add to your app: \`npx ivorie add ${name}\``, ...sources].join('\n\n') + '\n', config()));
    },
  );

  server.registerTool(
    'add_components',
    {
      description:
        'Copy components or blocks, and what they need, into this app (it needs components.json, from `npx ivorie init`). Files the user changed are kept. Packages are not installed: run the install commands in the answer.',
      inputSchema: fromJsonSchema<{ names: string[] }>({
        type: 'object',
        properties: { names: { type: 'array', items: { type: 'string' }, minItems: 1, description: 'Names from list_components.' } },
        required: ['names'],
      }),
    },
    // Never installs: npm would print on stdout, which carries the protocol.
    async ({ names }) => text(reportLines(await runAdd(names, { cwd, registry, skipInstall: true })).join('\n')),
  );
  return server;
}

/** Serves until the client closes stdin. */
export function runMcp(cwd: string, version: string, registry?: string): void {
  serveStdio(() => createServer(cwd, version, registry), { onerror: (err) => console.error(err) });
}

#!/usr/bin/env node
// ivorie: copy Ivorie Angular components into your app.
import { existsSync, readFileSync } from 'node:fs';
import { parseArgs, type ParseArgsConfig } from 'node:util';
import { runAdd } from './commands/add.ts';
import { runApply } from './commands/apply.ts';
import { runCreate } from './commands/create.ts';
import { diffOutput, runDiff } from './commands/diff.ts';
import { ask, runInit } from './commands/init.ts';
import { MCP_CLIENTS, runMcpInit } from './commands/mcp-init.ts';
import { listLines, runList } from './commands/list.ts';
import { runMigrate } from './commands/migrate.ts';
import { runMigrateIcons } from './commands/migrate-icons.ts';
import { printReport, red } from './log.ts';

const HELP = `Usage: ivorie <command> [options]

Commands:
  create <dir>       Make a new app from a template: --template ai-chat (default), dashboard or landing
  init               Set up the theme and components.json in an Angular 22 app
  add <names...>     Copy components into your app (add --all for every one)
  list               List the components and blocks
  diff [name]        Show how your copy differs from the registry (no name: list the items with updates)
  apply <theme>      Change the theme: a theme name (glass, bento, …) or an ivp1_ code from the playground
  migrate [paths...] Update code written for Ivorie 1.x or the old ui-* components (default: src)
  migrate icons --from <lib> --to <lib> [paths...]
                     Rename your @ng-icons icons to another library (default: src)
  mcp                Start the MCP server for AI tools (Claude Code, Cursor, VS Code)
  mcp init --client <claude|cursor|vscode|codex|opencode>
                     Add the MCP server to the AI tool's project config

Common options:
  --registry <dir|url>  Use another registry (default: the bundled one)
  --skip-install        Print the install command instead of running it
  --dry-run             Show what would change, write nothing
  -h, --help            Show help
  -v, --version         Show the version

init options:
  --project <name>      App in angular.json (needed when there are several)
  --path <dir>          Where components go (default: src/app/ui)
  --prefix <prefix>     Selector prefix (default: iv)
  --theme <name|code>   A theme or an ivp1_ code (default: nacre). Themes: nacre, slate,
                        frame, glass, bento, clay, mono, tint.
                        Each brings its own defaults; the options below change them.
  --accent <name>       Accent color over the base color (base = none; blue, rose, emerald, …)
  --base-color <name>   Base color (neutral, zinc, stone, …)
  --font <name>         Font
  --font-heading <name> Heading font (inherit = same as font)
  --font-mono <name>    Code font (system = the system mono stack; jetbrains-mono, geist-mono, …)
  --radius <name>       Radius (default, none, small, medium, large)
  --icon-library <name> Icons (lucide, tabler, phosphor, hugeicons, remix)
  --chart-color <name>  Chart colors (accent = follow --accent, base = greys, or an accent)
  --menu-accent <name>  Menu highlight (subtle, bold = primary color)
  --force               Run again over an existing setup
  -y, --yes             No prompts, use the defaults

apply options:
  --project <name>      App in angular.json (needed when there are several)

add options:
  --overwrite           Replace files you changed
  --all                 Add every component

list options:
  --type <type>         component or block
  --category <name>     Blocks of one category, for example ai, login or pricing. A wrong name lists them all
  --tag <tag>           Blocks with this tag
  --json                Print JSON

migrate options:
  --rename-map <file>   Use another rename map
  --from, --to <lib>    migrate icons: the libraries (lucide, tabler, phosphor, hugeicons, remix)
`;

const common = {
  registry: { type: 'string' },
  'skip-install': { type: 'boolean' },
  'dry-run': { type: 'boolean' },
  help: { type: 'boolean', short: 'h' },
} as const satisfies ParseArgsConfig['options'];

const OPTIONS = {
  init: {
    ...common,
    project: { type: 'string' },
    path: { type: 'string' },
    prefix: { type: 'string' },
    theme: { type: 'string' },
    accent: { type: 'string' },
    'base-color': { type: 'string' },
    font: { type: 'string' },
    'font-heading': { type: 'string' },
    'font-mono': { type: 'string' },
    radius: { type: 'string' },
    'icon-library': { type: 'string' },
    'chart-color': { type: 'string' },
    'menu-accent': { type: 'string' },
    force: { type: 'boolean' },
    yes: { type: 'boolean', short: 'y' },
  },
  apply: { ...common, project: { type: 'string' } },
  create: { registry: { type: 'string' }, 'skip-install': { type: 'boolean' }, help: { type: 'boolean', short: 'h' }, template: { type: 'string' } },
  add: { ...common, overwrite: { type: 'boolean' }, all: { type: 'boolean' } },
  list: {
    registry: { type: 'string' },
    help: { type: 'boolean', short: 'h' },
    type: { type: 'string' },
    category: { type: 'string' },
    tag: { type: 'string' },
    json: { type: 'boolean' },
  },
  diff: { registry: { type: 'string' }, help: { type: 'boolean', short: 'h' } },
  migrate: {
    registry: { type: 'string' },
    'dry-run': { type: 'boolean' },
    'rename-map': { type: 'string' },
    from: { type: 'string' },
    to: { type: 'string' },
    help: { type: 'boolean', short: 'h' },
  },
  mcp: { registry: { type: 'string' }, help: { type: 'boolean', short: 'h' }, client: { type: 'string' }, yes: { type: 'boolean', short: 'y' }, 'dry-run': { type: 'boolean' } },
} as const satisfies Record<string, ParseArgsConfig['options']>;

function version(): string {
  // Built: next to this file. Source: one folder up.
  const built = new URL('./package.json', import.meta.url);
  return JSON.parse(readFileSync(existsSync(built) ? built : new URL('../package.json', import.meta.url), 'utf8')).version;
}

/** The exit code, or null to keep running until there is nothing left to do (mcp). */
async function main(argv: string[]): Promise<number | null> {
  const [command, ...rest] = argv;
  if (command === '--version' || command === '-v') {
    console.log(version());
    return 0;
  }
  if (!command || command === '--help' || command === '-h' || command === 'help') {
    console.log(HELP);
    return 0;
  }
  if (!(command in OPTIONS)) {
    console.error(`${red('error:')} unknown command "${command}"\n`);
    console.error(HELP);
    return 1;
  }
  const { values: v, positionals } = parseArgs({
    args: rest,
    options: OPTIONS[command as keyof typeof OPTIONS],
    allowPositionals: true,
    strict: true,
  }) as { values: Record<string, string | boolean | undefined>; positionals: string[] };
  if (v['help']) {
    console.log(HELP);
    return 0;
  }
  const cwd = process.cwd();
  if (command === 'mcp' && positionals[0] === 'init') {
    const clients = Object.keys(MCP_CLIENTS).join(', ');
    let client = v['client'] as string | undefined;
    if (!client && (!process.stdin.isTTY || v['yes'])) throw new Error(`mcp init needs --client (${clients})`);
    client ??= await ask(`Which AI tool? ${clients}`, 'claude');
    const dryRun = v['dry-run'] === true;
    const { file, changed } = runMcpInit(cwd, client, { dryRun });
    if (!changed) console.log(`${file} already has ivorie`);
    else console.log(dryRun ? `would write ${file}` : `wrote ${file}: your AI tool starts the Ivorie MCP server from this folder`);
    return 0;
  }
  if (command === 'mcp' && positionals.length) throw new Error(`unknown mcp command "${positionals[0]}" (available: init)`);
  if (command === 'mcp') {
    // Loaded only here: it brings the MCP SDK.
    const { runMcp } = await import('./mcp.ts');
    runMcp(cwd, version(), v['registry'] as string | undefined);
    return null;
  }
  if (command === 'list') {
    const str = (key: string) => v[key] as string | undefined;
    const items = await runList({ cwd, registry: str('registry'), type: str('type'), category: str('category'), tag: str('tag') });
    console.log(v['json'] ? JSON.stringify(items, null, 2) : listLines(items).join('\n'));
    return 0;
  }
  if (command === 'diff') {
    const diffs = await runDiff(positionals[0], { cwd, registry: v['registry'] as string | undefined });
    console.log(diffOutput(diffs, positionals[0]).join('\n'));
    return 0;
  }
  const dryRun = v['dry-run'] === true;
  const common = { cwd, dryRun, registry: v['registry'] as string | undefined, skipInstall: v['skip-install'] === true };

  if (command === 'init') {
    const r = await runInit({
      ...common,
      project: v['project'] as string | undefined,
      path: v['path'] as string | undefined,
      prefix: v['prefix'] as string | undefined,
      theme: v['theme'] as string | undefined,
      accent: v['accent'] as string | undefined,
      baseColor: v['base-color'] as string | undefined,
      font: v['font'] as string | undefined,
      fontHeading: v['font-heading'] as string | undefined,
      fontMono: v['font-mono'] as string | undefined,
      radius: v['radius'] as string | undefined,
      iconLibrary: v['icon-library'] as string | undefined,
      chartColor: v['chart-color'] as string | undefined,
      menuAccent: v['menu-accent'] as string | undefined,
      force: v['force'] === true,
      yes: v['yes'] === true,
    });
    printReport(r, dryRun);
  } else if (command === 'create') {
    const r = await runCreate(positionals[0], { ...common, template: v['template'] as string | undefined });
    printReport(r, dryRun);
  } else if (command === 'apply') {
    const r = await runApply(positionals[0], { ...common, project: v['project'] as string | undefined });
    printReport(r, dryRun);
  } else if (command === 'add') {
    const r = await runAdd(positionals, { ...common, overwrite: v['overwrite'] === true, all: v['all'] === true });
    printReport(r, dryRun);
  } else if (positionals[0] === 'icons') {
    const r = await runMigrateIcons(positionals.slice(1), { cwd, dryRun, from: v['from'] as string | undefined, to: v['to'] as string | undefined });
    printReport(r, dryRun);
  } else {
    const r = await runMigrate(positionals, { cwd, dryRun, registry: v['registry'] as string | undefined, renameMap: v['rename-map'] as string | undefined });
    printReport(r, dryRun);
  }
  return 0;
}

main(process.argv.slice(2)).then(
  (code) => {
    if (code !== null) process.exit(code);
  },
  (err: Error) => {
    console.error(`${red('error:')} ${err.message}`);
    if (process.env['DEBUG'] === 'ivorie') console.error(err.stack);
    process.exit(1);
  },
);

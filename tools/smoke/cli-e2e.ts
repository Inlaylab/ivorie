// CLI end-to-end smoke (network): fresh `ng new --ssr` apps. One set up with `ivorie init + add` (dialog through the MCP server) and one
// with the npm package must build and render the same button classes and CSS rules. A third, made with
// `ivorie init --theme <playground code>`, must get that look, and `ivorie apply default` must switch it to the frost look.
// Usage: npm run smoke:cli
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { startMcp } from '../../projects/cli/test/mcp-client.ts';
import { PRESET_GOLDEN } from '../../projects/cli/test/preset.fixture.ts';

const ROOT = process.cwd();
const SMOKE = resolve('.smoke');
const work = join(tmpdir(), `ivorie-e2e-${Date.now()}`);
const failures: string[] = [];
const warnings: string[] = [];

const run = (cmd: string, cwd = ROOT) => execSync(cmd, { cwd, stdio: 'inherit' });

function pack(dir: string): string {
  const out = execSync(`npm pack ${dir} --pack-destination "${SMOKE}" --json`, { encoding: 'utf8' });
  return join(SMOKE, JSON.parse(out)[0].filename);
}

const APP_TS = (from: string) => `import { Component, TemplateRef, inject, viewChild } from '@angular/core';
import { IvButton } from '${from}/button${from.startsWith('.') ? '/public-api' : ''}';
import { IV_DIALOG_IMPORTS, IvDialog } from '${from}/dialog${from.startsWith('.') ? '/public-api' : ''}';

@Component({
  selector: 'app-root',
  imports: [IvButton, IV_DIALOG_IMPORTS],
  templateUrl: './app.html',
})
export class App {
  private readonly dialog = inject(IvDialog);
  private readonly tpl = viewChild.required<TemplateRef<unknown>>('tpl');

  open() {
    this.dialog.open(this.tpl());
  }
}
`;

const APP_HTML = `<main class="flex gap-2 p-8">
  <button ivButton (click)="open()">Open</button>
  <button ivButton variant="outline">Outline</button>
  <button ivButton variant="destructive">Delete</button>
</main>
<ng-template #tpl>
  <iv-dialog-header><iv-dialog-title>Hello</iv-dialog-title></iv-dialog-header>
</ng-template>
`;

function newApp(name: string, cliMajor: string) {
  run(`npx -y @angular/cli@${cliMajor} new ${name} --ssr --style=css --skip-git --skip-tests --defaults`, work);
  return join(work, name);
}

function writeApp(app: string, from: string) {
  writeFileSync(join(app, 'src/app/app.ts'), APP_TS(from));
  writeFileSync(join(app, 'src/app/app.html'), APP_HTML);
}

/** Renders a copied block in the app: `<app-login-01 />` next to the buttons. */
function withBlock(app: string, name: string, cls: string) {
  const ts = join(app, 'src/app/app.ts');
  writeFileSync(
    ts,
    `import { ${cls} } from './blocks/${name}/${name}';
` + readFileSync(ts, 'utf8').replace('imports: [', `imports: [${cls}, `),
  );
  writeFileSync(join(app, 'src/app/app.html'), readFileSync(join(app, 'src/app/app.html'), 'utf8') + `<app-${name} />
`);
}

/** Every file under dir, recursively. */
const filesIn = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? filesIn(join(dir, d.name)) : [join(dir, d.name)]));

const browserDir = (app: string, name: string) => join(app, 'dist', name, 'browser');

function buttonClasses(app: string, name: string): string[] {
  const html = readFileSync(join(browserDir(app, name), 'index.html'), 'utf8');
  return [...html.matchAll(/<button\b[^>]*>/g)]
    .map((m) => m[0])
    .filter((tag) => tag.includes('data-slot="button"'))
    .map((tag) => /\sclass="([^"]*)"/.exec(tag)?.[1] ?? '');
}

function stylesCss(app: string, name: string): string {
  const dir = browserDir(app, name);
  const file = readdirSync(dir).find((f) => /^styles-.*\.css$/.test(f));
  if (!file) throw new Error(`${name}: no styles-*.css`);
  return readFileSync(join(dir, file), 'utf8');
}

function cssRules(app: string, name: string): string[] {
  const css = stylesCss(app, name);
  return [...css.matchAll(/\.cn-button(?:-variant-destructive)?\{[^}]*\}/g)].map((m) => m[0]);
}

let ok = false;
try {
  rmSync(SMOKE, { recursive: true, force: true });
  mkdirSync(SMOKE);
  mkdirSync(work, { recursive: true });

  run('node tools/registry/build.ts');
  run('node tools/cli/build.ts');
  const cliTgz = pack('./dist/cli');
  run('npx ng build ui');
  const uiTgz = pack('./dist/ui');
  const cliMajor = /\d+/.exec(JSON.parse(readFileSync('package.json', 'utf8')).devDependencies['@angular/cli'])![0];

  // 1. CLI: init + add.
  const cliApp = newApp('cli-app', cliMajor);
  run(`npm i -D "${cliTgz}"`, cliApp);
  run('npx ivorie init --yes', cliApp);
  if (!/<!-- ivorie:start -->[\s\S]+<!-- ivorie:end -->/.test(readFileSync(join(cliApp, 'AGENTS.md'), 'utf8'))) failures.push('cli-app: AGENTS.md has no Ivorie section');
  // An MCP client lists and adds the dialog, then runs the install commands it got back. The CLI adds the rest.
  const mcp = await startMcp([join(cliApp, 'node_modules/ivorie/index.js'), 'mcp'], cliApp).legacy();
  const list = await mcp.call('list_components', { query: 'dialog' });
  if (!/^dialog \(component\)/m.test(list.text)) failures.push(`mcp: list_components has no dialog:\n${list.text}`);
  const added = await mcp.call('add_components', { names: ['dialog'] });
  if (added.isError || !existsSync(join(cliApp, 'src/app/ui/dialog/dialog.ts'))) failures.push(`mcp: add_components failed:\n${added.text}`);
  await mcp.close();
  for (const [, cmd] of added.text.matchAll(/^note {2}((?:npm|pnpm|yarn|bun) .+)$/gm)) run(cmd, cliApp);
  run('npx ivorie add button login-01 dashboard-01 chat-02', cliApp);
  writeApp(cliApp, './ui');
  withBlock(cliApp, 'login-01', 'Login01');
  withBlock(cliApp, 'chat-02', 'Chat02');

  // 2. npm package, following installation.md, on the default theme (slate), like the CLI app.
  const npmApp = newApp('npm-app', cliMajor);
  run(`npm i "${uiTgz}" @angular/cdk@^${cliMajor}`, npmApp);
  run('npm i -D tailwindcss @tailwindcss/postcss tw-animate-css', npmApp);
  writeFileSync(join(npmApp, '.postcssrc.json'), '{ "plugins": { "@tailwindcss/postcss": {} } }\n');
  writeFileSync(
    join(npmApp, 'src/styles.css'),
    '@import "@inlaylab/ivorie/styles/theme.css";\n@import "@inlaylab/ivorie/styles/theme-slate.css";\n',
  );
  const index = join(npmApp, 'src/index.html');
  writeFileSync(index, readFileSync(index, 'utf8').replace('<body>', '<body class="theme-slate">'));
  writeApp(npmApp, '@inlaylab/ivorie');

  run('npx ng build', cliApp);
  run('npx ng build', npmApp);

  // The login-01 and chat-02 blocks add buttons after the app's own three; compare only those three.
  const [a, b] = [buttonClasses(cliApp, 'cli-app').slice(0, 3), buttonClasses(npmApp, 'npm-app')];
  if (a.length !== 3) failures.push(`cli-app: expected 3 buttons, found ${a.length}`);
  if (JSON.stringify(a) !== JSON.stringify(b)) failures.push(`button classes differ:\n  cli: ${a.join(' | ')}\n  npm: ${b.join(' | ')}`);
  const [ca, cb] = [cssRules(cliApp, 'cli-app'), cssRules(npmApp, 'npm-app')];
  if (!ca.length) failures.push('cli-app: no .cn-button rules in CSS');
  if (JSON.stringify(ca) !== JSON.stringify(cb)) failures.push(`.cn-button rules differ:\n  cli: ${ca.join('\n')}\n  npm: ${cb.join('\n')}`);

  // 3. A playground preset in a fresh app gives that look; apply changes it back.
  const presetApp = newApp('preset-app', cliMajor);
  run(`npm i -D "${cliTgz}"`, presetApp);
  run(`npx ivorie init --yes --theme ${PRESET_GOLDEN.code}`, presetApp);
  run('npx ivorie add button dialog', presetApp);
  writeApp(presetApp, './ui');
  run('npx ng build', presetApp);
  const look = (expect: Record<string, RegExp>, step: string) => {
    const css = stylesCss(presetApp, 'preset-app');
    const html = readFileSync(join(browserDir(presetApp, 'preset-app'), 'index.html'), 'utf8');
    for (const [what, re] of Object.entries(expect)) {
      if (!re.test(what === 'body' ? html : css)) failures.push(`preset-app ${step}: ${what} missing (${re})`);
    }
  };
  // Olive light --primary is oklch(0.228 0.013 107.4); minifiers drop the leading 0.
  look(
    {
      primary: /--primary:\s*oklch\(0?\.228 0?\.013 107\.4\)/,
      radius: /--radius:\s*\.875rem/,
      font: /Inter Variable/,
      heading: /Lora Variable/,
      style: /\.theme-nova/,
      body: /<body[^>]*class="[^"]*theme-nova/,
    },
    'init --theme <code>',
  );
  // The default look is slate with the blue accent (light --primary oklch(0.488 0.243 264.376)).
  run('npx ivorie apply default', presetApp);
  run('npx ng build', presetApp);
  look({ primary: /--primary:\s*oklch\(0?\.488 0?\.243 264\.376\)/, style: /\.theme-slate/, body: /<body[^>]*class="[^"]*theme-slate/ }, 'apply default');
  // An accent preset: blue primary, emerald charts, bold menu accent (= primary), on sera.
  run('npx ivorie init --yes --force --theme sera --accent blue --chart-color emerald --menu-accent bold', presetApp);
  run('npx ng build', presetApp);
  look(
    {
      primary: /--primary:\s*oklch\(0?\.488 0?\.243 264\.376\)/,
      chart: /--chart-1:\s*oklch\(0?\.845 0?\.143 164\.978\)/,
      accent: /--accent:\s*oklch\(0?\.488 0?\.243 264\.376\)/,
      style: /\.theme-sera/,
      body: /<body[^>]*class="[^"]*theme-sera/,
    },
    'init --theme --accent',
  );

  // 4. A tabler app: the set is copied, wired into app.config.ts and the app builds with @ng-icons installed.
  const tablerApp = newApp('tabler-app', cliMajor);
  run(`npm i -D "${cliTgz}"`, tablerApp);
  run('npx ivorie init --yes --icon-library tabler', tablerApp);
  // sidebar-07 has icons: the rename check below must have names to check.
  run('npx ivorie add button dialog login-01 sidebar-07', tablerApp);
  writeApp(tablerApp, './ui');
  withBlock(tablerApp, 'login-01', 'Login01');
  run('npx ng build', tablerApp);
  const config = readFileSync(join(tablerApp, 'src/app/app.config.ts'), 'utf8');
  if (!config.includes('provideIvIcons(COMPONENT_ICONS)')) failures.push('tabler-app: app.config.ts has no provideIvIcons(COMPONENT_ICONS)');
  if (!existsSync(join(tablerApp, 'src/app/ui/icons-tabler/icons.ts'))) failures.push('tabler-app: icons-tabler was not copied');
  if (!existsSync(join(tablerApp, 'node_modules/@ng-icons/tabler-icons'))) failures.push('tabler-app: @ng-icons/tabler-icons was not installed');
  for (const f of filesIn(join(tablerApp, 'src/app/blocks'))) {
    if (readFileSync(f, 'utf8').includes('lucide')) failures.push(`tabler-app: ${f} still names lucide`);
  }

  // 5. shadcn compat: the registry items are shadcn items.
  try {
    run(`npx -y shadcn@latest add "${resolve('dist/registry/r/badge.json')}" --yes`, npmApp);
    if (!existsSync(join(npmApp, 'src/app/ui/badge/badge.ts'))) warnings.push('shadcn add ran but src/app/ui/badge/badge.ts is missing');
  } catch (err) {
    warnings.push(`shadcn add failed: ${(err as Error).message.split('\n')[0]}`);
  }
  ok = failures.length === 0;
} catch (err) {
  failures.push((err as Error).message.split('\n')[0]);
}

warnings.forEach((w) => console.warn(`WARN smoke-cli: ${w}`));
if (ok) {
  rmSync(work, { recursive: true, force: true });
  console.log('PASS smoke-cli');
} else {
  console.error(`FAIL smoke-cli:\n${failures.map((f) => `  ${f}`).join('\n')}\n  kept: ${work}`);
  process.exit(1);
}

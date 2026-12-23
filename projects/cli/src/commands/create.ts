// ivorie create <dir> --template <name>: a new app from a template, with the parts it uses copied in.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInstall } from '../install.ts';
import { blockImports, runAdd } from './add.ts';
import { runInit } from './init.ts';
import type { CommonOptions, Report } from './report.ts';

export interface CreateOptions extends CommonOptions {
  template?: string;
}

interface Template {
  theme: string;
  /** What this template needs on top of the lists below: the font, and what its parts import. */
  dependencies: Record<string, string>;
  devDependencies?: Record<string, string>;
  scripts?: Record<string, string>;
}

/** The default theme's font. Every template starts on it; `ivorie apply <theme>` changes it. */
const FONT = { '@fontsource-variable/atkinson-hyperlegible-next': '^5.3.1' };

export const TEMPLATES: Record<string, Template> = {
  'ai-chat': { theme: 'nacre', dependencies: { ...FONT } },
  dashboard: {
    theme: 'nacre',
    dependencies: { ...FONT, 'd3-scale': '^4.0.3', 'd3-shape': '^3.2.1' },
    devDependencies: { '@types/d3-scale': '^4.0.9', '@types/d3-shape': '^3.2.0' },
  },
  landing: {
    theme: 'nacre',
    dependencies: { ...FONT },
    devDependencies: { marked: '^18.1.2' },
    // The pages come from Markdown: see src/content/build.mjs.
    scripts: { content: 'node src/content/build.mjs', prestart: 'npm run content', prebuild: 'npm run content' },
  },
};
const UI_PATH = 'src/app/ui';

// The versions of the root package.json; create.test.ts keeps them in step.
const DEPENDENCIES = {
  '@angular/cdk': '^22.3.0',
  '@angular/common': '^22.3.0',
  '@angular/compiler': '^22.3.0',
  '@angular/core': '^22.3.0',
  '@angular/forms': '^22.3.0',
  '@angular/platform-browser': '^22.3.0',
  '@angular/platform-server': '^22.3.0',
  '@angular/router': '^22.3.0',
  '@angular/ssr': '^22.3.0',
  // The icons the copied parts draw.
  '@ng-icons/core': '^36.1.0',
  '@ng-icons/lucide': '^36.1.0',
  'class-variance-authority': '^0.7.1',
  clsx: '^2.1.1',
  express: '^5.1.0',
  rxjs: '~7.8.0',
  'tailwind-merge': '^3.7.0',
  tslib: '^2.3.0',
  'tw-animate-css': '^1.4.0',
};
const DEV_DEPENDENCIES = {
  '@angular/build': '^22.3.0',
  '@angular/cli': '^22.3.0',
  '@angular/compiler-cli': '^22.3.0',
  '@tailwindcss/postcss': '^4.3.5',
  '@types/express': '^5.0.1',
  '@types/node': '^26.6.12',
  postcss: '^8.5.0',
  tailwindcss: '^4.3.5',
  typescript: '~6.0.3',
};

const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';

function projectFiles(name: string, { dependencies, devDependencies, scripts }: Template): Record<string, string> {
  return {
    'package.json': json({
      name,
      version: '0.0.0',
      private: true,
      scripts: { start: 'ng serve', build: 'ng build', 'serve:ssr': `node dist/${name}/server/server.mjs`, ...scripts },
      dependencies: { ...DEPENDENCIES, ...dependencies },
      devDependencies: { ...DEV_DEPENDENCIES, ...devDependencies },
    }),
    'angular.json': json({
      $schema: './node_modules/@angular/cli/lib/config/schema.json',
      version: 1,
      projects: {
        [name]: {
          projectType: 'application',
          root: '',
          sourceRoot: 'src',
          prefix: 'app',
          architect: {
            build: {
              builder: '@angular/build:application',
              options: {
                browser: 'src/main.ts',
                index: 'src/index.html',
                server: 'src/main.server.ts',
                tsConfig: 'tsconfig.app.json',
                styles: ['src/styles.css'],
                outputMode: 'server',
                // Add your domain before you deploy.
                security: { allowedHosts: ['localhost'] },
                ssr: { entry: 'src/server.ts' },
              },
              configurations: {
                production: { outputHashing: 'all' },
                development: { optimization: false, extractLicenses: false, sourceMap: true },
              },
              defaultConfiguration: 'production',
            },
            serve: { builder: '@angular/build:dev-server', options: { buildTarget: `${name}:build:development` } },
          },
        },
      },
    }),
    'tsconfig.json': json({
      compileOnSave: false,
      compilerOptions: {
        strict: true,
        noImplicitOverride: true,
        noPropertyAccessFromIndexSignature: true,
        noImplicitReturns: true,
        noFallthroughCasesInSwitch: true,
        skipLibCheck: true,
        isolatedModules: true,
        experimentalDecorators: true,
        importHelpers: true,
        target: 'ES2022',
        module: 'preserve',
      },
      angularCompilerOptions: {
        enableI18nLegacyMessageIdFormat: false,
        strictInjectionParameters: true,
        strictInputAccessModifiers: true,
        typeCheckHostBindings: true,
        strictTemplates: true,
      },
    }),
    'tsconfig.app.json': json({ extends: './tsconfig.json', compilerOptions: { types: ['node'] }, include: ['src/**/*.ts'] }),
    '.postcssrc.json': json({ plugins: { '@tailwindcss/postcss': {} } }),
    '.gitignore': 'node_modules/\ndist/\n.angular/\n',
  };
}

/** The template's sources: next to the built CLI, or in the repo when run from source. */
function templateSrc(name: string): string {
  const built = fileURLToPath(new URL(`../templates/${name}/src/`, import.meta.url));
  return existsSync(built) ? built : fileURLToPath(new URL(`../../../../templates/${name}/src/`, import.meta.url));
}

export async function runCreate(dir: string, o: CreateOptions): Promise<Report> {
  const template = o.template ?? 'ai-chat';
  if (!Object.hasOwn(TEMPLATES, template)) throw new Error(`unknown template "${template}" (templates: ${Object.keys(TEMPLATES).join(', ')})`);
  if (!dir) throw new Error('name a folder, e.g. "ivorie create my-app --template ai-chat"');
  const root = resolve(o.cwd, dir);
  if (existsSync(root) && readdirSync(root).length) throw new Error(`${root} is not empty`);
  const name = basename(root).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'app';

  mkdirSync(root, { recursive: true });
  try {
    return await fill(root, dir, template, name, o);
  } catch (e) {
    // The folder was new or empty: remove the half-made app, so the same command can run again.
    rmSync(root, { recursive: true, force: true });
    throw e;
  }
}

async function fill(root: string, dir: string, template: string, name: string, o: CreateOptions): Promise<Report> {
  for (const [file, content] of Object.entries(projectFiles(name, TEMPLATES[template]))) writeFileSync(join(root, file), content);
  // The workspace's styles.css and specs do not belong in the app.
  const src = templateSrc(template);
  cpSync(src, join(root, 'src'), { recursive: true, filter: (f) => !f.endsWith('.spec.ts') && !f.endsWith('styles.css') });
  writeFileSync(join(root, 'src/styles.css'), '');

  const options = { cwd: root, registry: o.registry, skipInstall: o.skipInstall };
  const report = await runInit({ ...options, theme: TEMPLATES[template].theme, path: UI_PATH, prefix: 'iv', yes: true });

  const sources = (readdirSync(join(root, 'src'), { recursive: true }) as string[])
    .map((f) => join(root, 'src', f))
    .filter((f) => f.endsWith('.ts') && !f.startsWith(join(root, UI_PATH)));
  const parts = sources.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/'@inlaylab\/ivorie\/(?:extras\/)?([a-z-]+)'/g)].map((m) => m[1]));
  await runAdd([...new Set(parts)].sort(), options, report);
  for (const file of sources) writeFileSync(file, blockImports(readFileSync(file, 'utf8'), file, join(root, UI_PATH)));

  // init and add install only what package.json does not list yet; this installs the rest.
  // runInstall skips an empty list, so a harmless flag makes it a plain `npm install`.
  if (!o.skipInstall) await runInstall({ root, pm: 'npm', angularMajor: 22, deps: new Set() }, ['--no-fund'], false);
  report.notes.push(`next: cd ${dir}${o.skipInstall ? ' && npm install' : ''} && npm start`);
  return report;
}

import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { ensureCssImports, ensureFirstLine, relativeImport, setBodyThemeClass, setIconProvider, setMarkedSection } from '../src/edit.ts';

const IMPORTS = ['@import "tailwindcss";', '@import "tw-animate-css";'];

test('ensureCssImports adds missing lines after the last @import', () => {
  const css = '@import "./a.css";\n\nbody { color: red; }\n';
  assert.equal(
    ensureCssImports(css, IMPORTS),
    '@import "./a.css";\n@import "tailwindcss";\n@import "tw-animate-css";\n\nbody { color: red; }\n',
  );
});

test('ensureCssImports adds at the top when there is no @import', () => {
  assert.equal(ensureCssImports('body {}\n', IMPORTS), '@import "tailwindcss";\n@import "tw-animate-css";\nbody {}\n');
  assert.equal(ensureCssImports('', IMPORTS), '@import "tailwindcss";\n@import "tw-animate-css";\n');
});

test('single quotes and import options count as present', () => {
  const css = "@import 'tailwindcss';\n@import \"tw-animate-css\" layer(x);\n";
  assert.equal(ensureCssImports(css, IMPORTS), css);
  const pre = '@import "tailwindcss" prefix(tw);\n';
  assert.equal(ensureCssImports(pre, ['@import "tailwindcss";']), pre);
});

test('CRLF and BOM are kept', () => {
  const css = '﻿@import "./a.css";\r\nbody {}\r\n';
  const out = ensureCssImports(css, IMPORTS);
  assert.ok(out.startsWith('﻿@import "./a.css";\r\n@import "tailwindcss";\r\n'));
  assert.doesNotMatch(out.replace(/\r\n/g, ''), /\n/);
});

test('ensureCssImports is idempotent', () => {
  const once = ensureCssImports('body {}\n', IMPORTS);
  assert.equal(ensureCssImports(once, IMPORTS), once);
});

test('ensureFirstLine puts the line first once, keeping the BOM and line endings', () => {
  const css = '﻿@import "tailwindcss";\r\nbody {}\r\n';
  const out = ensureFirstLine(css, '@layer ng-icon;');
  assert.equal(out, '﻿@layer ng-icon;\r\n@import "tailwindcss";\r\nbody {}\r\n');
  assert.equal(ensureFirstLine(out, '@layer ng-icon;'), out);
  assert.equal(ensureFirstLine('', '@layer ng-icon;'), '@layer ng-icon;\n');
});

test('ensureFirstLine moves the line up when it is present further down', () => {
  assert.equal(ensureFirstLine('@import "tailwindcss";\n@layer ng-icon;\n', '@layer ng-icon;'), '@layer ng-icon;\n@import "tailwindcss";\n');
});

const KNOWN = ['maia', 'clay', 'slate', 'glass', 'slate', 'graphite'];

test('setBodyThemeClass adds, appends and replaces the theme class (and a 1.5 style class)', () => {
  assert.equal(setBodyThemeClass('<body>', 'maia', KNOWN), '<body class="theme-maia">');
  assert.equal(setBodyThemeClass('<body class="mat-typography">', 'maia', KNOWN), '<body class="mat-typography theme-maia">');
  assert.equal(setBodyThemeClass('<body class="a theme-clay b">', 'maia', KNOWN), '<body class="a b theme-maia">');
  assert.equal(setBodyThemeClass('<body class="a style-clay b">', 'maia', KNOWN), '<body class="a b theme-maia">');
  const once = setBodyThemeClass('<html><body id="x">\n</body></html>', 'maia', KNOWN);
  assert.equal(once, '<html><body id="x" class="theme-maia">\n</body></html>');
  assert.equal(setBodyThemeClass(once, 'maia', KNOWN), once);
});

test("setBodyThemeClass keeps the app's own theme-* and style-* classes", () => {
  assert.equal(setBodyThemeClass('<body class="theme-dark mat-typography">', 'slate', KNOWN), '<body class="theme-dark mat-typography theme-slate">');
  assert.equal(setBodyThemeClass('<body class="theme-glass style-slate style-guide x">', 'slate', KNOWN), '<body class="style-guide x theme-slate">');
});

test('relativeImport uses / and ./ on every OS', () => {
  assert.equal(relativeImport('src\\styles.css', 'src\\app\\ui\\styles\\theme.css', path.win32), './app/ui/styles/theme.css');
  assert.equal(relativeImport('src/a/styles.css', 'src/x/y.css', path.posix), '../x/y.css');
});

test('setIconProvider adds, swaps and removes the icon set provider', () => {
  const base = "import { ApplicationConfig } from '@angular/core';\n\nexport const appConfig: ApplicationConfig = {\n  providers: [provideRouter(routes)],\n};\n";
  const tabler = setIconProvider(base, './ui/icon/public-api', './ui/icons-tabler/public-api');
  assert.equal(
    tabler,
    "import { ApplicationConfig } from '@angular/core';\nimport { provideIvIcons } from './ui/icon/public-api';\nimport { COMPONENT_ICONS } from './ui/icons-tabler/public-api';\n\nexport const appConfig: ApplicationConfig = {\n  providers: [provideIvIcons(COMPONENT_ICONS), provideRouter(routes)],\n};\n",
  );
  assert.equal(setIconProvider(tabler, './ui/icon/public-api', './ui/icons-tabler/public-api'), tabler);
  assert.match(setIconProvider(tabler, './ui/icon/public-api', './ui/icons-remix/public-api'), /from '\.\/ui\/icons-remix\/public-api';\n\n/);
  assert.equal(setIconProvider(tabler, './ui/icon/public-api'), base);
  assert.equal(setIconProvider('providers: []', 'a', 'b').endsWith('providers: [provideIvIcons(COMPONENT_ICONS)]'), true);
  assert.equal(setIconProvider('export const x = 1;\n', 'a', 'b'), 'export const x = 1;\n');
});

const S = '<!-- ivorie:start -->\nrules\n<!-- ivorie:end -->';

test('setMarkedSection: an empty file gets the section', () => {
  assert.equal(setMarkedSection('', S), S + '\n');
});

test('setMarkedSection: other text keeps every byte, the section goes last', () => {
  assert.equal(setMarkedSection('# Mine\n', S), '# Mine\n\n' + S + '\n');
  assert.equal(setMarkedSection('# Mine', S), '# Mine\n\n' + S + '\n');
  assert.equal(setMarkedSection('\uFEFF# Mine\r\nb\r\n', S), '\uFEFF# Mine\r\nb\r\n\r\n' + S.replaceAll('\n', '\r\n') + '\r\n');
});

test('setMarkedSection: an old section is replaced in place, twice gives the same', () => {
  const old = 'a\r\n<!-- ivorie:start -->\r\nold $& text\r\n<!-- ivorie:end -->\r\nb';
  const next = setMarkedSection(old, S);
  assert.equal(next, 'a\r\n' + S.replaceAll('\n', '\r\n') + '\r\nb');
  assert.equal(setMarkedSection(next, S), next);
  assert.equal(setMarkedSection('a', S.replace('rules', 'cost $& more')), 'a\n\n' + S.replace('rules', 'cost $& more') + '\n');
});

test('setMarkedSection: a broken marker pair is left alone', () => {
  for (const t of ['a <!-- ivorie:start --> b', 'a <!-- ivorie:end --> b', '<!-- ivorie:end -->\n<!-- ivorie:start -->', `<!-- ivorie:start --> lost\nMY RULES\n${S}`, `${S}\nMY RULES\n${S}`, `${S}\nmine\n<!-- ivorie:end -->`]) {
    assert.equal(setMarkedSection(t, S), t);
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SITE, plainPage, plainPages } from './plain.ts';

const TABS = "---\ntitle: Tabs\ndescription: Tab panels.\nsection: component\nentry: '@inlaylab/ivorie/tabs'\n---\n\n";
const GUIDE = '---\ntitle: CLI\ndescription: The CLI.\nsection: guide\norder: 1\n---\n\n';
const demos = new Map([
  ['tabs', 'export default class Tabs {}\n'],
  ['tabs-icons', "import { lucideX } from '@ng-icons/lucide';\n"],
  ['tabs-ticks', 'const a = "````";\n'],
]);
const LUCIDE = /Demos draw icons with `@ng-icons\/lucide`/g;

test('a component page: title, description, import, add command, main demo', () => {
  const { md, title, section, soon } = plainPage('tabs', TABS + '## Usage\n', demos);
  assert.ok(md.startsWith('# Tabs\n\n> Tab panels.\n'));
  assert.ok(md.includes('Import: `@inlaylab/ivorie/tabs`'));
  assert.ok(md.includes('Add to your app: `npx ivorie add tabs`'));
  assert.ok(md.includes('## Example\n\n```ts\nexport default class Tabs {}\n```\n'));
  assert.ok(md.indexOf('## Example') < md.indexOf('## Usage'));
  assert.ok(md.endsWith('\n') && !md.endsWith('\n\n'));
  assert.doesNotMatch(md, /^---$|section:/m);
  assert.deepEqual({ title, section, soon }, { title: 'Tabs', section: 'component', soon: false });
});

test('a guide has no add command and no example', () => {
  const { md } = plainPage('cli', GUIDE + 'Body.\n', demos);
  assert.doesNotMatch(md, /Add to your app|## Example/);
});

test('a demo marker becomes its source; inside a fence it stays', () => {
  const { md } = plainPage('cli', GUIDE + '<!-- demo: tabs -->\n\n```html\n<!-- demo: tabs -->\n```\n', demos);
  assert.equal(md.split('export default class Tabs').length, 2);
  assert.ok(md.includes('```html\n<!-- demo: tabs -->\n```'));
});

test('a demo with backticks gets a longer fence', () => {
  assert.ok(plainPage('cli', GUIDE + '<!-- demo: tabs-ticks -->\n', demos).md.includes('`````ts\nconst a'));
});

test('an unknown demo throws', () => {
  assert.throws(() => plainPage('cli', GUIDE + '<!-- demo: nope -->\n', demos), /unknown demo "nope" in cli\.md/);
});

test('site links become absolute, docs links point at the .md page', () => {
  const body = '[CLI](docs/cli#add) [x](playground) [y](https://a.b) [z](#api)\n\n```md\n[CLI](docs/cli)\n```\n\n| a |\n|---|\n| [B](docs/button) |\n';
  const { md } = plainPage('cli', GUIDE + body, demos);
  assert.ok(md.includes(`[CLI](${SITE}docs/cli.md#add) [x](${SITE}playground) [y](https://a.b) [z](#api)`));
  assert.ok(md.includes('```md\n[CLI](docs/cli)\n```'));
  assert.ok(md.includes(`| [B](${SITE}docs/button.md) |`));
});

test('the icon note shows once, only when a demo imports @ng-icons/lucide', () => {
  const twice = plainPage('tabs', TABS + '<!-- demo: tabs-icons -->\n\n<!-- demo: tabs-icons -->\n', demos).md;
  assert.equal(twice.match(LUCIDE)?.length, 1);
  assert.ok(twice.search(LUCIDE) < twice.indexOf('```ts'));
  assert.equal(plainPage('tabs', TABS, demos).md.match(LUCIDE), null);
});

test('every real page: no markers, no relative links, small enough for one tool answer', () => {
  const pages = plainPages();
  assert.ok(pages.length > 70);
  for (const { slug, md } of pages) {
    const prose = md.replace(/^(`{3,}|~{3,})[\s\S]*?^\1[ \t]*$/gm, '');
    assert.doesNotMatch(prose, /<!-- demo:/, slug);
    assert.doesNotMatch(prose, /\]\((?!https?:|#|mailto:)/, slug);
    assert.ok(md.length < 60_000, `${slug}: ${md.length}`);
  }
  const sections = pages.map((p) => p.section);
  assert.deepEqual([...new Set(sections)], ['guide', 'component', 'charts']);
  assert.deepEqual(sections, [...sections].sort((a, b) => ['guide', 'component', 'charts'].indexOf(a) - ['guide', 'component', 'charts'].indexOf(b)));
});

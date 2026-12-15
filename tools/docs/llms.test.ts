import { test } from 'node:test';
import assert from 'node:assert/strict';
import { llmsFullTxt, llmsTxt } from './llms.ts';
import { SITE, type PlainPage } from './plain.ts';

const page = (slug: string, section: PlainPage['section'], over: Partial<PlainPage> = {}): PlainPage => ({
  slug, title: slug[0].toUpperCase() + slug.slice(1), description: `About ${slug}.`, section, soon: false, md: '', ...over,
});
const pages = [page('cli', 'guide'), page('later', 'guide', { soon: true }), page('button', 'component'), page('charts-area', 'charts')];
const txt = llmsTxt(pages, [{ name: 'login-01', title: 'Login', description: 'A login form.' }]);

test('llms.txt follows the llmstxt.org order', () => {
  const lines = txt.split('\n');
  assert.equal(lines[0], '# Ivorie');
  assert.ok(lines[2].startsWith('> '));
  assert.deepEqual(lines.filter((l) => l.startsWith('## ')), ['## Guides', '## Components', '## Charts', '## Blocks']);
  assert.ok(txt.endsWith('\n') && !txt.endsWith('\n\n'));
});

test('each page links its .md file; a block links its registry item', () => {
  assert.ok(txt.includes('\n- [Button](https://inlaylab.github.io/ivorie/docs/button.md): About button.\n'));
  assert.ok(txt.includes(`\n- [Login (login-01)](${SITE}r/r/login-01.json): A login form.\n`));
});

test('a page that is not out yet is left out', () => {
  assert.doesNotMatch(txt, /later/i);
});

test('it names both ways to import and the MCP command', () => {
  for (const s of ["'@inlaylab/ivorie/button'", 'components.json', 'npx -y ivorie@latest mcp']) assert.ok(txt.includes(s), s);
});

test('llms.txt links llms-full.txt', () => {
  assert.ok(txt.includes(`${SITE}llms-full.txt`));
});

test('llms-full.txt: every page that is out, in section order, whole', () => {
  const full = llmsFullTxt([
    page('button', 'component', { md: '# Button\n\nA button.\n' }),
    page('cli', 'guide', { md: '# CLI\n\nThe CLI.\n' }),
    page('later', 'guide', { soon: true, md: '# Later\n' }),
  ]);
  assert.ok(full.startsWith('# Ivorie\n'));
  assert.ok(full.indexOf('# CLI\n\nThe CLI.') < full.indexOf('# Button\n\nA button.'));
  assert.doesNotMatch(full, /Later/);
  assert.ok(full.endsWith('A button.\n'));
});

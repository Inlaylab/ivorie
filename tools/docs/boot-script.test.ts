// The inline appearance script in apps/docs/src/index.html runs before Angular. It must never throw,
// whatever localStorage holds or does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const html = readFileSync('apps/docs/src/index.html', 'utf8');
const script = /<body[^>]*>[\s\S]*?<script>([\s\S]*?)<\/script>/.exec(html)![1];

function run(storage: { getItem(key: string): string | null }, prefersDark = false) {
  // index.html ships dark markup: the script takes dark off only for a saved "light", or "system" on a light OS.
  const classes = new Set<string>(['dark']);
  const head: unknown[] = [];
  const document = {
    documentElement: {
      classList: { add: (c: string) => classes.add(c), remove: (c: string) => classes.delete(c) },
      style: { colorScheme: '' },
    },
    body: { className: 'theme-nacre' },
    head: { appendChild: (el: unknown) => head.push(el) },
    createElement: () => ({}),
  };
  const context = {
    document,
    matchMedia: () => ({ matches: prefersDark }),
    get localStorage() {
      return storage;
    },
  };
  runInNewContext(script, context);
  return { dark: classes.has('dark'), body: document.body.className, links: head.length };
}

test('no saved state: dark, whatever the OS says', () => {
  assert.deepEqual(run({ getItem: () => null }, false), { dark: true, body: 'theme-nacre', links: 0 });
});

test('the markup is dark before the script runs', () => {
  assert.match(html, /<html lang="en" class="dark" style="color-scheme: dark">/);
});

test('saved dark stays dark on a light OS', () => {
  assert.equal(run({ getItem: () => '{"mode":"dark"}' }, false).dark, true);
});

test('saved light stays light on a dark OS; saved system follows the media query', () => {
  assert.equal(run({ getItem: () => '{"mode":"light"}' }, true).dark, false);
  assert.equal(run({ getItem: () => '{"mode":"system"}' }, false).dark, false);
  assert.equal(run({ getItem: () => '{"mode":"system"}' }, true).dark, true);
});

test('corrupt JSON: defaults, no throw', () => {
  assert.deepEqual(run({ getItem: () => '{bad' }), { dark: true, body: 'theme-nacre', links: 0 });
});

test('getItem throws: defaults, no throw', () => {
  const r = run({
    getItem: () => {
      throw new Error('SecurityError');
    },
  });
  assert.deepEqual(r, { dark: true, body: 'theme-nacre', links: 0 });
});

test('localStorage getter throws: no throw', () => {
  const classes: string[] = [];
  runInNewContext(script, {
    document: { documentElement: { classList: { add: (c: string) => classes.push(c) } } },
    get localStorage(): never {
      throw new Error('SecurityError');
    },
  });
  assert.deepEqual(classes, []);
});

test('saved dark mode applies; a saved style is ignored (the site is always Nacre)', () => {
  const r = run({ getItem: () => JSON.stringify({ mode: 'dark', style: 'vega' }) });
  assert.deepEqual(r, { dark: true, body: 'theme-nacre', links: 0 });
});

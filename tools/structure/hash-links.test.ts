// A copied block lives in an app with <base href="/">. A plain href="#x" resolves against the base, so on any route
// but / it loads the home page. In-page links use routerLink with a fragment instead.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === 'node_modules' ? [] : files(join(dir, e.name))) : e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts') ? [join(dir, e.name)] : [],
  );
}

test('blocks and templates have no plain # links', () => {
  const bad = ['projects/blocks', 'templates'].flatMap(files).flatMap((f) =>
    readFileSync(f, 'utf8')
      .split('\n')
      .map((line, i) => (/\bhref="#|href: '#/.test(line) ? `${f}:${i + 1}` : null))
      .filter((x): x is string => x !== null),
  );
  assert.deepEqual(bad, []);
});

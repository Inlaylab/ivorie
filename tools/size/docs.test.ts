import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstLoadFiles } from './docs.ts';

test('first load: module scripts, stylesheets and module preloads, local only, once each', () => {
  const html = [
    '<link rel="stylesheet" href="styles-A.css" media="print" onload="this.media=\'all\'">',
    '<link rel="modulepreload" href="chunk-B.js">',
    '<link rel="icon" href="favicon.svg">',
    '<link rel="preconnect" href="https://fonts.example.com">',
    '<script src="main-C.js" type="module"></script>',
    '<script src="main-C.js" type="module"></script>',
    '<script type="application/ld+json">{}</script>',
    '<link rel="alternate" href="changelog.xml">',
  ].join('\n');
  assert.deepEqual(firstLoadFiles(html), ['styles-A.css', 'chunk-B.js', 'main-C.js']);
});

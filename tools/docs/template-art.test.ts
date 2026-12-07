// The AI chat template is shown as vector art: sharp at every size and density, no screenshots to retake.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const root = new URL('../../apps/docs/', import.meta.url);

test('the template art is one SVG per scheme, and no raster copies remain', () => {
  for (const scheme of ['light', 'dark']) {
    const file = new URL(`public/template/ai-chat-${scheme}.svg`, root);
    assert.ok(existsSync(file), `ai-chat-${scheme}.svg exists`);
    assert.match(readFileSync(file, 'utf8'), /^<svg [^>]*viewBox="0 0 1280 800"/);
  }
  assert.deepEqual(readdirSync(new URL('public/template/', root)).filter((f) => !f.endsWith('.svg')), []);
});

test('the template page and the home page show the SVGs', () => {
  const md = readFileSync(new URL('content/ai-chat-template.md', root), 'utf8');
  const home = readFileSync(new URL('src/app/pages/home.ts', root), 'utf8');
  for (const scheme of ['light', 'dark']) {
    assert.ok(md.includes(`src="template/ai-chat-${scheme}.svg"`), `md shows ${scheme}`);
    assert.ok(home.includes(`'template/ai-chat-${scheme}.svg'`), `home shows ${scheme}`);
  }
  assert.doesNotMatch(md + home, /ai-chat-[a-z0-9-]*\.png/);
});

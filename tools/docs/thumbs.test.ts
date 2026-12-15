import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { blockClip, demoClip, thumbs } from './thumbs.ts';

const files = thumbs().flatMap((t) => ['light', 'dark'].map((mode) => `apps/docs/public/thumbs/${t.kind}/${t.name}-${mode}.webp`));

test('every block, component and chart page has a light and a dark thumbnail', () => {
  assert.ok(files.length > 400);
  assert.deepEqual(files.filter((f) => !existsSync(f)), [], 'run: node tools/docs/thumbs.ts (after npm run docs:build)');
});

test('a demo fills its tile: a small part is enlarged, a tall one starts at its top, both 16:10', () => {
  const small = demoClip({ x: 216, y: 304, width: 80, height: 32 });
  assert.deepEqual(small, { x: 128, y: 240, width: 256, height: 160, scale: 2.5 });
  const tall = demoClip({ x: 32, y: 60, width: 448, height: 520 });
  assert.deepEqual(tall, { x: 0, y: 36, width: 512, height: 320, scale: 1.25 });
  const card = demoClip({ x: 106, y: 220, width: 300, height: 200 });
  assert.equal(card.width / card.height, 1.6);
  assert.equal(card.x + card.width / 2, 256);
  assert.ok(card.width < 512);
});

test('a block is cut to what it draws: a small card is enlarged at most twice, a whole screen stays whole, both 16:10', () => {
  const card = blockClip({ x: 440, y: 225, width: 400, height: 350 });
  assert.equal(card.width / card.height, 1.6);
  assert.equal(card.x + card.width / 2, 640);
  assert.equal(card.y + card.height / 2, 400);
  assert.ok(card.width < 1280 && card.width >= 640);
  assert.ok(card.scale > 640 / 1280);
  assert.deepEqual(blockClip({ x: 0, y: 0, width: 1280, height: 800 }), { x: 0, y: 0, width: 1280, height: 800, scale: 0.5 });
  const tiny = blockClip({ x: 600, y: 380, width: 80, height: 40 });
  assert.equal(tiny.width, 640);
  // The clip never leaves the screen.
  const low = blockClip({ x: 400, y: 640, width: 480, height: 160 });
  assert.ok(low.y + low.height <= 800 && low.y >= 0);
});

test('the thumbnails stay under 4 MB', () => {
  const bytes = files.filter((f) => existsSync(f)).reduce((sum, f) => sum + statSync(f).size, 0);
  assert.ok(bytes < 4 * 1024 * 1024, `${(bytes / 1024 / 1024).toFixed(2)} MB`);
});

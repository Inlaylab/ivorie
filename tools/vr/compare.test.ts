import { test } from 'node:test';
import assert from 'node:assert/strict';
import { changedPixels } from './compare.ts';

const px = (...rgb: number[]) => new Uint8ClampedArray(rgb.flatMap((v) => [v, v, v, 255]));

test('equal images have no changed pixels', () => {
  assert.equal(changedPixels(px(0, 100, 255), px(0, 100, 255)), 0);
});

test('anti-aliasing noise is ignored, a real change is counted', () => {
  assert.equal(changedPixels(px(100, 100), px(108, 100)), 0);
  assert.equal(changedPixels(px(100, 100), px(140, 100)), 1);
});

test('a change of alpha alone counts', () => {
  assert.equal(changedPixels(new Uint8ClampedArray([0, 0, 0, 255]), new Uint8ClampedArray([0, 0, 0, 0])), 1);
});

test('images of different size differ in every pixel of the larger one', () => {
  assert.equal(changedPixels(px(1), px(1, 1, 1)), 3);
});

test('it runs from its source text, as in the browser', () => {
  const copy = new Function(`return ${changedPixels.toString()}`)() as typeof changedPixels;
  assert.equal(copy(px(0), px(255)), 1);
});

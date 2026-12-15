import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fakeBrowser } from '@inlaylab/ivorie/testing';
import { ivReducedMotion, ivWhileVisible } from './motion';

describe('motion helpers', () => {
  let page: ReturnType<typeof fakeBrowser>;
  beforeEach(() => (page = fakeBrowser(document)));
  afterEach(() => page.restore());

  it('ivWhileVisible reports each change', () => {
    const seen: boolean[] = [];
    ivWhileVisible(document.body, (v) => seen.push(v));
    page.see(true);
    page.see(false);
    expect(seen).toEqual([true, false]);
  });

  it('ivReducedMotion reads the system setting', () => {
    expect(ivReducedMotion(document)).toBe(false);
    page.state.reduced = true;
    expect(ivReducedMotion(document)).toBe(true);
  });

  it('without observers or media queries, content counts as visible and motion as allowed', () => {
    page.restore();
    const seen: boolean[] = [];
    ivWhileVisible(document.body, (v) => seen.push(v))();
    expect(seen).toEqual([true]);
    expect(ivReducedMotion(document)).toBe(false);
  });
});

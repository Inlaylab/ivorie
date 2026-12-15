import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ivCopy } from './copy';

describe('ivCopy', () => {
  afterEach(() => vi.useRealTimers());

  const make = () => TestBed.runInInjectionContext(() => ivCopy());
  const clipboard = (writeText: (t: string) => Promise<void>) =>
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });

  it('writes the text and says so for two seconds', async () => {
    vi.useFakeTimers();
    const written: string[] = [];
    clipboard(async (t) => void written.push(t));
    const copy = make();
    copy.copy('npm i');
    await vi.advanceTimersByTimeAsync(0);
    expect(written).toEqual(['npm i']);
    expect(copy.copied()).toBe(true);
    await vi.advanceTimersByTimeAsync(2000);
    expect(copy.copied()).toBe(false);
  });

  it('stays as it was when the browser refuses', async () => {
    clipboard(() => Promise.reject(new Error('denied')));
    const copy = make();
    copy.copy('x');
    await Promise.resolve();
    await Promise.resolve();
    expect(copy.copied()).toBe(false);
  });
});

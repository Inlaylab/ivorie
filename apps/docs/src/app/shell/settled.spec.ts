import { PendingTasks } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { markSettled } from './settled';

describe('markSettled', () => {
  const root = document.documentElement;
  // Specs that render the root App (preview, view) leave the mark on the shared <html>.
  beforeEach(() => root.removeAttribute('data-settled'));
  afterEach(() => root.removeAttribute('data-settled'));

  it('marks <html> only once the app has no pending work', async () => {
    const done = TestBed.inject(PendingTasks).add();
    TestBed.runInInjectionContext(markSettled);
    TestBed.tick();
    await new Promise((r) => setTimeout(r, 50));
    expect(root.hasAttribute('data-settled')).toBe(false);

    done();
    await vi.waitFor(() => expect(root.hasAttribute('data-settled')).toBe(true));
  });
});

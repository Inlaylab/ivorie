import { ApplicationRef, DOCUMENT, afterNextRender, inject } from '@angular/core';

/**
 * Sets `data-settled` on <html> once the page is stable and its first idle blocks are in. The SSR
 * smoke waits for it. A page with many blocks that hydrate later (/all) is still hydrating then.
 */
export function markSettled(): void {
  const app = inject(ApplicationRef);
  const root = inject(DOCUMENT).documentElement;
  afterNextRender(async () => {
    await app.whenStable();
    // Idle blocks start only now. Let them start, then wait for them too. Safari has no requestIdleCallback.
    await new Promise<void>((done) =>
      'requestIdleCallback' in globalThis ? requestIdleCallback(() => done()) : setTimeout(done),
    );
    await app.whenStable();
    if (!app.destroyed) root.setAttribute('data-settled', '');
  });
}

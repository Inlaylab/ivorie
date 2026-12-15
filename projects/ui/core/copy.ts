import { DOCUMENT, DestroyRef, inject, signal } from '@angular/core';

/** Writes to the clipboard and says so for two seconds. Call it in an injection context. */
export function ivCopy() {
  const clipboard = inject(DOCUMENT).defaultView?.navigator.clipboard;
  const copied = signal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  return {
    copied: copied.asReadonly(),
    copy(text: string): void {
      clipboard
        ?.writeText(text)
        .then(() => {
          copied.set(true);
          clearTimeout(timer);
          timer = setTimeout(() => copied.set(false), 2000);
        })
        // Denied or not focused: nothing changes, so the person can try again.
        .catch(() => {});
    },
  };
}

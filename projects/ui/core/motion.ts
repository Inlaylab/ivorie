/**
 * Reports whether `el` is on screen, on every change. Where there is no IntersectionObserver it says yes once.
 * Returns the function that stops watching. Browser only.
 */
export function ivWhileVisible(el: Element, change: (visible: boolean) => void): () => void {
  const win = el.ownerDocument.defaultView!;
  if (!win.IntersectionObserver) {
    change(true);
    return () => {};
  }
  const seen = new win.IntersectionObserver((entries) => change(entries[entries.length - 1].isIntersecting));
  seen.observe(el);
  return () => seen.disconnect();
}

/** The person asked for less motion. Browser only. */
export function ivReducedMotion(doc: Document): boolean {
  return !!doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

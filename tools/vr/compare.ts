// Counts the pixels that differ between two RGBA buffers. Self-contained: vr.ts sends its source
// text to the browser, which decodes the PNGs.
export function changedPixels(a: Uint8ClampedArray, b: Uint8ClampedArray): number {
  if (a.length !== b.length) return Math.max(a.length, b.length) / 4;
  let changed = 0;
  for (let i = 0; i < a.length; i += 4) {
    // A channel may drift this much: anti-aliasing is not a change.
    for (let c = i; c < i + 4; c++) {
      if (Math.abs(a[c] - b[c]) > 16) {
        changed++;
        break;
      }
    }
  }
  return changed;
}

// A line diff (longest common subsequence) and its unified format, for `ivorie diff`. No dependency.

export interface DiffOp {
  /** ' ' same, '-' only in the old text, '+' only in the new. */
  t: ' ' | '-' | '+';
  s: string;
}

/** The edit script from a to b. Removals come before additions, as in git. */
export function diffLines(a: string[], b: string[]): DiffOp[] {
  // Common start and end first: most copies differ in a few lines, so the table stays small.
  let pre = 0;
  while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++;
  let suf = 0;
  while (suf < a.length - pre && suf < b.length - pre && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf++;
  const x = a.slice(pre, a.length - suf);
  const y = b.slice(pre, b.length - suf);
  const n = x.length;
  const w = y.length + 1;
  // lcs[i * w + j]: length of the longest common subsequence of x[i..] and y[j..].
  const lcs = new Int32Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = y.length - 1; j >= 0; j--) {
      lcs[i * w + j] = x[i] === y[j] ? lcs[(i + 1) * w + j + 1] + 1 : Math.max(lcs[(i + 1) * w + j], lcs[i * w + j + 1]);
    }
  }
  const ops: DiffOp[] = a.slice(0, pre).map((s) => ({ t: ' ', s }));
  let i = 0;
  let j = 0;
  while (i < n || j < y.length) {
    if (i < n && j < y.length && x[i] === y[j]) {
      ops.push({ t: ' ', s: x[i++] });
      j++;
    } else if (i < n && (j === y.length || lcs[(i + 1) * w + j] >= lcs[i * w + j + 1])) ops.push({ t: '-', s: x[i++] });
    else ops.push({ t: '+', s: y[j++] });
  }
  for (const s of a.slice(a.length - suf)) ops.push({ t: ' ', s });
  return ops;
}

/** Lines with their `\n`, so a missing end newline is a change. */
const lines = (text: string) => (text === '' ? [] : text.split(/(?<=\n)/));

/** `start,count` of a hunk side; `before` is the number of lines above it. */
const range = (before: number, count: number) => (count === 1 ? `${before + 1}` : `${count ? before + 1 : before},${count}`);

/** A unified diff from a to b, as `diff -u` and git print it. Empty when the texts are equal. */
export function unifiedDiff(a: string, b: string, from: string, to: string, context = 3): string {
  if (a === b) return '';
  const ops = diffLines(lines(a), lines(b));
  const changes = ops.flatMap((o, i) => (o.t === ' ' ? [] : [i]));
  const out = [`--- ${from}`, `+++ ${to}`];
  for (let c = 0; c < changes.length; ) {
    const start = Math.max(0, changes[c] - context);
    let last = changes[c];
    // Changes with at most 2 * context lines between them share a hunk.
    while (c < changes.length && changes[c] - last <= 2 * context + 1) last = changes[c++];
    const end = Math.min(ops.length, last + context + 1);
    const above = ops.slice(0, start);
    const body = ops.slice(start, end);
    const old = (o: DiffOp) => o.t !== '+';
    const neu = (o: DiffOp) => o.t !== '-';
    out.push(
      `@@ -${range(above.filter(old).length, body.filter(old).length)} +${range(above.filter(neu).length, body.filter(neu).length)} @@`,
    );
    for (const o of body) {
      out.push(o.t + o.s.replace(/\n$/, ''));
      if (!o.s.endsWith('\n')) out.push('\\ No newline at end of file');
    }
  }
  return out.join('\n') + '\n';
}

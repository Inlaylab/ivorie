// Terminal output. Colors are off with NO_COLOR or when stdout is not a TTY.
import type { Report } from './commands/report.ts';

const color = !process.env['NO_COLOR'] && process.stdout.isTTY;
const paint = (code: number) => (s: string) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
export const green = paint(32);
export const yellow = paint(33);
export const red = paint(31);
export const dim = paint(2);

export function reportLines(r: Report, dryRun = false): string[] {
  const verb = dryRun ? 'would write' : 'wrote';
  return [
    ...r.written.map((f) => `${green(verb)}  ${f}`),
    ...r.unchanged.map((f) => `${dim('unchanged')}  ${f}`),
    ...r.skipped.map((s) => `${yellow('skipped')}  ${s.file}: ${s.reason}`),
    ...r.installed.map((d) => `${green('installed')}  ${d}`),
    ...r.notes.map((n) => `${yellow('note')}  ${n}`),
  ];
}

export function printReport(r: Report, dryRun = false): void {
  for (const line of reportLines(r, dryRun)) console.log(line);
}

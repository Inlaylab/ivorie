// The line drawings behind the live demos on Home, as SVG. styles.css uses each one as a mask, so it takes the
// section's ink. One drawing per section, chosen for what the section shows. Run when a drawing changes:
// node tools/docs/grounds.ts. grounds.test.ts fails when a file is out of date.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const W = 1920;
const H = 1080;
const n = (v: number) => Math.round(v * 10) / 10;
const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill="none" stroke="#000">${body}</svg>\n`;

/** The 8px grid, every 64px stronger, with registration marks: the window at its true size (hero). */
function grid(): string {
  let minor = '';
  let major = '';
  for (let x = 0; x <= W; x += 8) (x % 64 ? (minor += `M${x} 0V${H}`) : (major += `M${x} 0V${H}`));
  for (let y = 0; y <= H; y += 8) (y % 64 ? (minor += `M0 ${y}H${W}`) : (major += `M0 ${y}H${W}`));
  const marks = [[192, 192], [1728, 192], [192, 896], [1728, 896]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16"/><path d="M${x - 28} ${y}H${x + 28}M${x} ${y - 28}V${y + 28}"/>`)
    .join('');
  return svg(`<path d="${minor}" stroke-width="0.5" opacity="0.5"/><path d="${major}" stroke-width="1"/><g stroke-width="1.5">${marks}</g>`);
}

/** Parts drawn in line: switch, checkbox, radio, slider, field, menu, avatar (every part, live). */
function parts(): string {
  const at = (x: number, y: number, s: string) => `<g transform="translate(${x} ${y})">${s}</g>`;
  const toggle = '<rect width="88" height="48" rx="24"/><circle cx="64" cy="24" r="17"/>';
  const check = '<rect width="40" height="40" rx="9"/><path d="M10 21l7 7l13-15"/>';
  const radio = '<circle cx="20" cy="20" r="20"/><circle cx="20" cy="20" r="8" fill="#000"/>';
  const slider = '<path d="M0 20H220"/><circle cx="140" cy="20" r="14"/>';
  const field = '<rect width="220" height="52" rx="10"/><path d="M20 26H120"/>';
  const menu = '<rect width="180" height="150" rx="12"/><path d="M20 36H140M20 76H120M20 116H150"/>';
  const avatar = '<circle cx="30" cy="30" r="30"/><circle cx="30" cy="24" r="10"/><path d="M12 50c6-10 30-10 36 0"/>';
  const button = '<rect width="150" height="52" rx="10"/><path d="M40 26H110"/>';
  return svg(
    `<g stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
      at(96, 120, toggle) + at(360, 72, field) + at(1440, 96, menu) + at(1700, 360, check) +
      at(120, 460, slider) + at(1640, 620, radio) + at(96, 820, menu) + at(1500, 880, field) +
      at(760, 980, button) + at(1180, 60, avatar) + at(420, 960, check) + at(1720, 140, radio) +
      at(1100, 980, toggle) + at(300, 300, radio) + at(1560, 470, avatar) +
      `</g>`,
  );
}

export const GROUNDS: Record<string, () => string> = { grid, parts };
export const OUT = 'apps/docs/src/backdrops';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, draw] of Object.entries(GROUNDS)) writeFileSync(`${OUT}/${name}.svg`, draw());
  console.log(`grounds: wrote ${Object.keys(GROUNDS).length} drawings to ${OUT}`);
}

// Visual regression: screenshots every /preview/ page at three widths, light and dark, and compares
// them to .vr/baseline/. A missing image is recorded. Changed ones fail and land in .vr/diff/.
// Usage: node tools/vr/vr.ts [nameFilter] [--update] (after ng build docs). --update or VR_UPDATE=1
// accepts the current look. VR_SKIP=1 skips. Env: VR_PORT (4320), SMOKE_BROWSER (chrome | msedge).
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { chromium, type Page } from 'playwright-core';
import { changedPixels } from './compare.ts';

if (process.env['VR_SKIP']) {
  console.log('PASS vr: skipped (VR_SKIP)');
  process.exit(0);
}

const SERVER = 'dist/docs/server/server.mjs';
const PORT = process.env['VR_PORT'] ?? '4320';
const WIDTHS = [375, 768, 1280];
const SCHEMES = ['light', 'dark'] as const;
const args = process.argv.slice(2);
const update = args.includes('--update') || !!process.env['VR_UPDATE'];
const filter = args.find((a) => !a.startsWith('--')) ?? '';

if (!existsSync(SERVER)) {
  console.error(`FAIL vr: ${SERVER} missing, run ng build docs`);
  process.exit(1);
}

const blocks = readdirSync('projects/blocks').filter((d) => existsSync(`projects/blocks/${d}/${d}.ts`));
const paths = ['scene/wall', ...blocks.map((b) => `block/${b}`)].filter((p) => p.includes(filter));
if (!paths.length) {
  console.error(`FAIL vr: no preview page matches "${filter}"`);
  process.exit(1);
}

/** Shoots until two shots in a row match: deferred blocks and charts render after the network is idle. */
async function settled(page: Page, width: number): Promise<Buffer> {
  // A fullPage shot resizes the window to 1x1 and back while it captures. Charts follow that resize, so
  // the shot caught them mid-layout. Grow the viewport to the page instead, and shoot it plainly.
  // The page can still grow after the first measure (late sections), so each round fits the viewport again.
  // It can also shrink (a lazy section smaller than its placeholder), and a min-h-svh page keeps the tall viewport
  // as blank space. So measure from the base height each time.
  const fit = async () => {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    await page.setViewportSize({ width, height: await page.evaluate(() => document.documentElement.scrollHeight) });
  };
  const shoot = () => page.screenshot({ animations: 'disabled', caret: 'hide' });
  // `@defer (on viewport)` sections load only once seen, and `on idle` can lose the race: show the whole page first.
  await page.setViewportSize({ width, height: 20_000 });
  await page.waitForTimeout(500);
  await fit();
  let last = await shoot();
  for (let i = 0; i < 10; i++) {
    await page.waitForTimeout(500);
    await fit();
    const next = await shoot();
    if (next.equals(last)) break;
    last = next;
  }
  await page.setViewportSize({ width, height: 900 });
  return last;
}

/** Share of changed pixels, decoded by a blank page's canvas. */
async function difference(page: Page, a: Buffer, b: Buffer): Promise<number> {
  return page.evaluate(
    async ([one, two, source]) => {
      const pixels = async (data: string) => {
        const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
        const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
        ctx.drawImage(image, 0, 0);
        return { width: image.width, data: ctx.getImageData(0, 0, image.width, image.height).data };
      };
      const [x, y] = [await pixels(one), await pixels(two)];
      const count = new Function(`return ${source}`)() as (a: Uint8ClampedArray, b: Uint8ClampedArray) => number;
      // Same byte count at another width is still another picture.
      return x.width === y.width ? count(x.data, y.data) / (Math.max(x.data.length, y.data.length) / 4) : 1;
    },
    [a.toString('base64'), b.toString('base64'), changedPixels.toString()],
  );
}

for (const dir of ['.vr/diff', '.vr/baseline']) {
  if (dir === '.vr/diff' || (update && !filter)) rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}

const server = spawn(process.execPath, [SERVER], { env: { ...process.env, PORT }, stdio: ['ignore', 'pipe', 'inherit'] });
const failures: string[] = [];
let recorded = 0;
let browser;
try {
  await new Promise<void>((resolve, reject) => {
    server.stdout!.on('data', (chunk) => String(chunk).includes('listening') && resolve());
    server.once('exit', (code) => reject(new Error(`server exited with code ${code}`)));
    setTimeout(() => reject(new Error('server did not print "listening" in 30 s')), 30_000).unref();
  });
  browser = await chromium.launch({ channel: process.env['SMOKE_BROWSER'] ?? 'chrome' });
  const differ = await browser.newPage();
  for (const scheme of SCHEMES) {
    for (const width of WIDTHS) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' });
      // Calendars and relative times must not change with the day. Only Date is fixed: page.clock also
      // fakes timers and frames, and renders stall.
      await context.addInitScript((now) => {
        const Real = Date;
        globalThis.Date = class extends Real {
          constructor(...args: unknown[]) {
            super(...((args.length ? args : [now]) as [number]));
          }
          static now() {
            return now;
          }
        } as DateConstructor;
      }, Date.parse('2026-01-15T12:00:00Z'));
      // The site is dark with no saved choice, whatever the OS: save the mode being shot.
      await context.addInitScript((mode) => localStorage.setItem('ivorie-docs:appearance', JSON.stringify({ mode })), scheme);
      const page = await context.newPage();
      for (const path of paths) {
        const name = `${path.replace('/', '-')}-${width}-${scheme}.png`;
        await page.goto(`http://localhost:${PORT}/preview/${path}`, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        const shot = await settled(page, width);
        const file = `.vr/baseline/${name}`;
        if (update || !existsSync(file)) {
          writeFileSync(file, shot);
          recorded++;
          continue;
        }
        const old = readFileSync(file);
        if (old.equals(shot)) continue;
        const share = await difference(differ, old, shot);
        // Under 0.01% is rendering noise.
        if (share <= 0.0001) continue;
        writeFileSync(`.vr/diff/${name}`, shot);
        failures.push(`${name}: ${(share * 100).toFixed(2)}% changed`);
      }
      await context.close();
    }
  }
} catch (err) {
  failures.push(String(err instanceof Error ? err.message : err).split('\n')[0]);
} finally {
  await browser?.close();
  server.kill();
}

if (failures.length) {
  console.error(`FAIL vr:\n${failures.map((f) => `  ${f}`).join('\n')}\nNew images: .vr/diff/. To accept them: node tools/vr/vr.ts --update`);
  process.exit(1);
}
console.log(`PASS vr: ${paths.length * WIDTHS.length * SCHEMES.length} images, ${recorded} recorded`);

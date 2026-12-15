// The still grounds behind the theme previews, drawn by our own iv-background. Run after `npm run docs:build`, when a
// drawing changes: node tools/docs/backdrops.ts. It needs a local Chrome.
// A file keeps only the alpha: styles.css uses it as a mask, so the ground takes the picked accent, light and dark.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const OUT = 'apps/docs/src/backdrops';
const PORT = 4399;
/**
 * Each drawing: alpha to take off first (the glow of the curves), how much stronger the rest gets, pixels per CSS pixel
 * (1.5 is the drawing's own limit), steps of alpha, and WebP quality. Hard edges are smallest lossless (1) with few
 * steps, soft ones lossy. The halftone is in the first screen of Home, so it stays at 1.
 */
const DRAWINGS = {
  curves: { cut: 44, gain: 1.8, scale: 1.5, steps: 5, quality: 1 },
  halftone: { cut: 0, gain: 1.2, scale: 1, steps: 5, quality: 1 },
  dots: { cut: 0, gain: 3, scale: 1.5, steps: 16, quality: 0.6 },
  points: { cut: 0, gain: 2, scale: 1, steps: 16, quality: 0.6 },
  pixels: { cut: 0, gain: 2, scale: 1.5, steps: 16, quality: 0.6 },
};

const server = spawn(process.execPath, ['dist/docs/server/server.mjs'], { env: { ...process.env, PORT: String(PORT) } });
await new Promise<void>((done, fail) => {
  server.stdout.on('data', (d) => String(d).includes('listening') && done());
  server.on('exit', () => fail(new Error('backdrops: the docs server did not start; run npm run docs:build')));
});
const browser = await chromium.launch({ channel: 'chrome' });
try {
  mkdirSync(OUT, { recursive: true });
  for (const [name, { scale, ...look }] of Object.entries(DRAWINGS)) {
    // As wide as a page gets, and shown at this size (styles.css): stretched, the lines blur.
    const page = await browser.newPage({ viewport: { width: 1920, height: 1200 }, deviceScaleFactor: scale, reducedMotion: 'reduce' });
    await page.goto(`http://localhost:${PORT}/preview/demo/background`, { waitUntil: 'networkidle' });
    await page.selectOption('select', name);
    // Black on white, full screen, nothing but the canvas.
    await page.addStyleTag({
      content: `iv-background { position: fixed !important; inset: 0; z-index: 9; border: 0 !important; border-radius: 0 !important; background: white !important; --iv-light: black !important; --iv-light-2: black !important }
        iv-background > :not(canvas) { display: none !important }`,
    });
    await page.waitForTimeout(1500);
    const shot = (await page.screenshot()).toString('base64');
    const webp = await page.evaluate(
      async ({ shot, cut, gain, steps, quality }) => {
        const img = new Image();
        img.src = `data:image/png;base64,${shot}`;
        await img.decode();
        const canvas = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const px = ctx.getImageData(0, 0, img.width, img.height);
        const step = 255 / (steps - 1);
        for (let i = 0; i < px.data.length; i += 4) {
          px.data[i + 3] = Math.round(Math.min(255, Math.max(0, 255 - px.data[i + 1] - cut) * gain) / step) * step;
          px.data[i] = px.data[i + 1] = px.data[i + 2] = 0;
        }
        ctx.putImageData(px, 0, 0);
        return canvas.toDataURL('image/webp', quality).split(',')[1];
      },
      { shot, ...look },
    );
    writeFileSync(`${OUT}/${name}.webp`, Buffer.from(webp, 'base64'));
    console.log(name, Buffer.from(webp, 'base64').length);
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}

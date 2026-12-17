// The thumbnails of /blocks, /docs/components and Home: each block, component demo and template, light and dark, as WebP.
// Run after `npm run docs:build`: node tools/docs/thumbs.ts. It needs a local Chrome.
import { execSync, spawn } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { listBlocks } from '../registry/items.ts';

const CONTENT = 'apps/docs/content';
const OUT = 'apps/docs/public/thumbs';

/** `name` names the files; `route` is the preview that shows it. A chart page shows its first demo. */
export function thumbs(): { kind: 'block' | 'demo' | 'template'; name: string; route: string }[] {
  const pages = readdirSync(CONTENT)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .flatMap((file) => {
      const md = readFileSync(`${CONTENT}/${file}`, 'utf8');
      const name = file.slice(0, -3);
      const section = /^section: (\w+)/m.exec(md)?.[1];
      if (section === 'component') return [{ kind: 'demo' as const, name, route: `/preview/demo/${name}` }];
      const demo = section === 'charts' ? /^<!-- demo: ([a-z0-9-]+) -->/m.exec(md)?.[1] : undefined;
      return demo ? [{ kind: 'demo' as const, name, route: `/preview/demo/${demo}` }] : [];
    });
  // Each template is its own app: the route is its best screen.
  const templates = Object.entries({ 'ai-chat': '/c/welcome', dashboard: '/', landing: '/' }).map(([name, route]) => ({ kind: 'template' as const, name, route }));
  return [...templates, ...listBlocks().map((b) => ({ kind: 'block' as const, name: b.name, route: `/preview/block/${b.name}` })), ...pages];
}

/** The part of the 512 px wide preview a demo's picture shows: its content with air around it, at most twice as large. */
export function demoClip(box: { x: number; y: number; width: number; height: number }) {
  const width = Math.min(512, Math.max(256, box.width + 64, (box.height + 48) * 1.6));
  const height = width / 1.6;
  const y = box.height + 48 > height ? box.y - 24 : box.y + box.height / 2 - height / 2;
  return { x: Math.min(Math.max(0, box.x + box.width / 2 - width / 2), 512 - width), y: Math.max(0, y), width, height, scale: 640 / width };
}

/**
 * The part of a 1280x800 block screen its picture shows: what it draws with air around it, at most twice as large.
 * At catalogue size a small form in a whole empty screen reads as a blank tile.
 */
export function blockClip(box: { x: number; y: number; width: number; height: number }) {
  const width = Math.min(1280, Math.max(640, box.width + 128, (box.height + 96) * 1.6));
  const height = width / 1.6;
  const y = box.height + 96 > height ? box.y - 48 : box.y + box.height / 2 - height / 2;
  return {
    x: Math.min(Math.max(0, box.x + box.width / 2 - width / 2), 1280 - width),
    y: Math.min(Math.max(0, y), 800 - height),
    width,
    height,
    scale: 640 / width,
  };
}

/**
 * In the page: the box around what the part under `root` draws. Full-width wrappers draw nothing, and neither does a
 * wrapper painted the page's own colour (a block's screen), so they don't count.
 */
const drawnBox = (root: string) => `(() => {
  const boxes = [];
  const add = (r) => r.width > 1 && r.height > 1 && boxes.push(r);
  const root = document.querySelector('${root}');
  const page = getComputedStyle(document.body).backgroundColor;
  for (const el of root.querySelectorAll('*')) {
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.opacity === '0' || el.classList.contains('sr-only')) continue;
    const clear = (c) => c === 'transparent' || c === page || / 0\\)$/.test(c);
    if (/^(svg|img|canvas|input|textarea|hr)$/i.test(el.tagName) || !clear(s.backgroundColor) || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || (parseFloat(s.borderTopWidth) && !clear(s.borderTopColor))) add(el.getBoundingClientRect());
    for (const n of el.childNodes) if (n.nodeType === 3 && n.data.trim()) { const r = document.createRange(); r.selectNodeContents(n); add(r.getBoundingClientRect()); }
  }
  if (!boxes.length) return null;
  const x = Math.max(0, Math.min(...boxes.map((b) => b.left))), y = Math.max(0, Math.min(...boxes.map((b) => b.top)));
  return { x, y, width: Math.min(innerWidth, Math.max(...boxes.map((b) => b.right))) - x, height: Math.min(innerHeight, Math.max(...boxes.map((b) => b.bottom))) - y };
})()`;

async function main(): Promise<void> {
  const { chromium } = await import('playwright-core');
  // The viewport each kind is drawn at. A block's picture is the whole viewport; a demo's is cut around the demo.
  const SHAPE = { block: { width: 1280, height: 800 }, demo: { width: 512, height: 640 }, template: { width: 1280, height: 800 } };
  const servers: ReturnType<typeof spawn>[] = [];
  const serve = async (app: string, port: number) => {
    const server = spawn(process.execPath, [`dist/${app}/server/server.mjs`], { env: { ...process.env, PORT: String(port) } });
    servers.push(server);
    await new Promise<void>((done, fail) => {
      server.stdout!.on('data', (d) => String(d).includes('listening') && done());
      server.on('exit', () => fail(new Error(`thumbs: the ${app} server did not start; run npm run docs:build`)));
    });
  };
  const PORT = 4391;
  await serve('docs', PORT);
  const ports = new Map<string, number>();
  for (const t of thumbs().filter((t) => t.kind === 'template')) {
    execSync(`npx ng build ${t.name}`, { stdio: 'ignore' });
    ports.set(t.name, PORT + 1 + ports.size);
    await serve(t.name, ports.get(t.name)!);
  }
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const mode of ['light', 'dark'] as const) {
      for (const kind of ['template', 'block', 'demo'] as const) {
        const { width, height } = SHAPE[kind];
        mkdirSync(`${OUT}/${kind}`, { recursive: true });
        const context = await browser.newContext({ viewport: { width, height }, colorScheme: mode, reducedMotion: 'reduce' });
        await context.addInitScript(`localStorage.setItem('ivorie-docs:appearance', '${JSON.stringify({ mode })}'); localStorage.setItem('iv-theme', '${JSON.stringify({ mode })}')`);
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        for (const t of thumbs().filter((t) => t.kind === kind)) {
          await page.goto(`http://localhost:${ports.get(kind === 'template' ? t.name : '') ?? PORT}${t.route}`, { waitUntil: 'networkidle' });
          await page.evaluate('document.fonts.ready');
          await page.waitForTimeout(300);
          const root = { demo: '.docs-demo', block: 'body', template: null }[kind];
          const box = root ? await page.evaluate<Parameters<typeof demoClip>[0] | null>(drawnBox(root)) : null;
          const clip = box
            ? (kind === 'demo' ? demoClip : blockClip)(box)
            : { x: 0, y: 0, width, height, scale: kind === 'template' ? 1 : 640 / width };
          const { data } = await cdp.send('Page.captureScreenshot', { format: 'webp', quality: 50, clip });
          writeFileSync(`${OUT}/${kind}/${t.name}-${mode}.webp`, Buffer.from(data, 'base64'));
        }
        await context.close();
        console.log(`thumbs: ${mode} ${kind} done`);
      }
    }
  } finally {
    await browser.close();
    servers.forEach((s) => s.kill());
  }
}

if (import.meta.main) await main();

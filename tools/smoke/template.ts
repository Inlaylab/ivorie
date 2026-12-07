// SSR smoke for a template: every route, on a phone and a desktop screen, in system Chrome. Fails on a
// server error, a console error, an NG0xxx warning or an axe violation.
// Usage: node tools/smoke/template.ts <distDir>. Env: SMOKE_PORT (4311), SMOKE_BROWSER (chrome | msedge).
// Use a development build to catch hydration mismatches.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { chromium, type Browser } from 'playwright-core';
import { failureOf, serverFailure } from './ssr-rules.ts';

// Every route of templates/ai-chat (app.routes.ts): new chat, a thread and an unknown one.
const ROUTES = ['/', '/c/welcome', '/c/nope'];
const SERVER = `${process.argv[2]}/server/server.mjs`;
const PORT = process.env['SMOKE_PORT'] ?? '4311';
const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js');

const failures: string[] = [];
const server = spawn(process.execPath, [SERVER], { env: { ...process.env, PORT } });
server.stderr!.setEncoding('utf8').on('data', (chunk: string) => {
  failures.push(...chunk.split(/\r?\n/).flatMap((line) => serverFailure(line) ?? []));
});

let browser: Browser | undefined;
let at = 'server start';
try {
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('server did not print "listening" in 30 s')), 30_000);
    server.stdout!.setEncoding('utf8').on('data', (chunk: string) => {
      if (!chunk.includes('listening')) return;
      clearTimeout(timer);
      resolve();
    });
    server.once('exit', (code) => reject(new Error(`server exited with code ${code}`)));
  });
  browser = await chromium.launch({ channel: process.env['SMOKE_BROWSER'] ?? 'chrome' });
  for (const width of [375, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    page.on('console', (msg) => {
      const f = failureOf({ type: msg.type(), text: msg.text().split('\n')[0] });
      if (f) failures.push(`${at}: ${f}`);
    });
    page.on('pageerror', (err) => failures.push(`${at}: page error: ${err.message}`));
    for (const route of ROUTES) {
      at = `${route} at ${width}px`;
      const res = await page.goto(`http://localhost:${PORT}${route}`, { waitUntil: 'networkidle' });
      if (res?.status() !== 200) failures.push(`${at}: status ${res?.status()}`);
      if (!(await res!.text()).includes('ngh=')) failures.push(`${at}: not server rendered`);
      await page.addScriptTag({ path: AXE });
      const violations = await page.evaluate(async () => {
        const { violations } = await (globalThis as any).axe.run();
        return violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => n.target.join(' ')).join(', ')}`);
      });
      failures.push(...violations.map((v: string) => `${at}: axe ${v}`));
    }
  }
} catch (err) {
  failures.push(`${at}: ${String(err instanceof Error ? err.message : err).split('\n')[0]}`);
} finally {
  await browser?.close();
  server.kill();
}

if (failures.length) {
  console.error(`FAIL smoke-template:\n${failures.map((f) => `  ${f}`).join('\n')}`);
  process.exit(1);
}
console.log(`PASS smoke-template: ${ROUTES.length} routes`);

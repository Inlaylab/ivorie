import { RESPONSE_INIT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it, vi } from 'vitest';
import { By } from '@angular/platform-browser';
import { PlaygroundLook } from '../playground/playground-look';
import BlockPage from './block';
import { blockTitle } from './block.resolver';

const responseInit: { status?: number } = {};

async function render(name = 'login-01') {
  Object.defineProperty(document.defaultView!, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }),
  });
  delete responseInit.status;
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'blocks/:name', component: BlockPage, title: blockTitle }]),
      { provide: RESPONSE_INIT, useValue: responseInit },
    ],
  });
  const harness = await RouterTestingHarness.create(`/blocks/${name}`);
  await harness.fixture.whenStable();
  return { el: harness.routeNativeElement!, fixture: harness.fixture };
}

describe('BlockPage', () => {
  it('has the site title, and a preview that runs to both screen edges without an outline', async () => {
    const { el } = await render();
    expect(el.querySelector('h1')!.className).toContain('docs-title');
    const frame = el.querySelector('[data-testid="preview-pane"]')!;
    expect(frame.closest('.docs-rail')).toBeNull();
    expect(frame.className).not.toMatch(/rounded|border|ring/);
    // The screen sits on the pane as a window, so you can see where the block ends and the page begins.
    expect(frame.querySelector('.docs-window docs-preview-frame')).not.toBeNull();
  });
  it('a block page shows its frame, command and files', async () => {
    const { el, fixture } = await render();
    expect(el.querySelector('h1')!.textContent).toContain('Login 01');
    expect(el.querySelector('iframe')!.getAttribute('src')).toMatch(/^preview\/block\/login-01\?preset=/);
    expect(el.querySelector('[data-testid="command"] [data-slot=command-value]')!.textContent!.trim()).toBe('npx ivorie@2.0 add login-01');
    [...el.querySelectorAll<HTMLElement>('[role="tab"]')].find((t) => t.textContent!.trim() === 'Code')!.click();
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r, 50));
    await fixture.whenStable();
    const files = [...el.querySelectorAll('[data-testid="file"]')].map((f) => f.textContent!.trim());
    expect(files).toEqual(['components/login-form.ts', 'login-01.ts']);
  });

  it('copies a prompt for an AI tool, and opens or reloads the preview', async () => {
    const written: string[] = [];
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => void written.push(t) } });
    const { el, fixture } = await render();
    [...el.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Copy prompt')!.click();
    await fixture.whenStable();
    expect(written).toEqual(['Add the Login 01 block from Ivorie to this Angular app. Run `npx ivorie@2.0 add login-01`, then put it on a page and connect it to real data.']);
    expect(el.querySelector('[data-testid="open"]')!.getAttribute('href')).toMatch(/^view\/block\/login-01\?preset=ivp1_/);
    expect(el.querySelector('[data-testid="reload"]')).not.toBeNull();
  });

  it('auth blocks list their inputs and outputs', async () => {
    const { el } = await render();
    const api = el.querySelector('[data-testid="api"]')!.textContent!;
    for (const name of ['pending', 'error', 'submitted', 'provider']) expect(api).toContain(name);
  });

  it('the theme picker reaches the frame', async () => {
    const { el, fixture } = await render();
    const frame = el.querySelector('iframe')!;
    const post = vi.spyOn(frame.contentWindow!, 'postMessage');
    // In the bar over the preview, so it is in reach on every screen size.
    expect(el.querySelector('[data-testid="preview-bar"] [data-testid="theme-select"]')).not.toBeNull();
    fixture.debugElement.query(By.directive(BlockPage)).injector.get(PlaygroundLook).pickTheme('bento');
    await fixture.whenStable();
    expect(post).toHaveBeenCalledWith({ type: 'ivorie-look', preset: expect.stringMatching(/^ivp1_/) }, location.origin);
  });

  it('names the block in the tab title', async () => {
    await render('login-01');
    expect(document.title).toBe('Login 01 block · Ivorie');
    expect(responseInit.status).toBeUndefined();
  });

  it('an unknown block is the 404 page, with a real 404 status', async () => {
    const { el } = await render('nope');
    expect(el.querySelector('docs-not-found')).not.toBeNull();
    expect(el.querySelector('a[href="/blocks"]')).toBeNull();
    expect(document.title).toBe('Not found · Ivorie');
    expect(responseInit.status).toBe(404);
  });

  it('has no axe violations', async () => {
    const { el } = await render();
    await expect(el).toHaveNoViolations();
  });
});

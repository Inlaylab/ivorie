import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../app';
import { routes } from '../app.routes';
import { DEFAULT_PRESET, encodePreset } from '../playground/preset-code';

const glass = encodePreset({ ...DEFAULT_PRESET, theme: 'glass' });
const clay = encodePreset({ ...DEFAULT_PRESET, theme: 'clay' });

/** The whole site at a URL: App with its shell, routed like the real thing. */
async function open(url: string) {
  Object.defineProperty(document.defaultView!, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }),
  });
  document.body.className = 'theme-slate';
  TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  const fixture = TestBed.createComponent(App);
  await TestBed.inject(Router).navigateByUrl(url);
  await fixture.whenStable();
  fixture.detectChanges();
  await fixture.whenStable();
  return { el: fixture.nativeElement as HTMLElement, fixture };
}

function post(origin: string, preset: string) {
  window.dispatchEvent(new MessageEvent('message', { origin, data: { type: 'ivorie-look', preset } }));
  TestBed.tick();
}

describe('PreviewPage', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    document.documentElement.removeAttribute('style');
    document.documentElement.className = '';
    document.body.className = '';
    document.body.removeAttribute('style');
    localStorage.clear();
  });

  it('renders the scene with no site chrome', async () => {
    const { el } = await open(`/preview/scene/wall?preset=${glass}`);
    expect(el.querySelector('docs-scene-wall')).not.toBeNull();
    expect(el.querySelector('docs-site-header')).toBeNull();
  }, 60_000);

  it('bare hides the page scrollbar; scrolling still works', async () => {
    await open(`/preview/scene/wall?preset=${glass}&bare=1`);
    expect(document.documentElement.style.scrollbarWidth).toBe('none');
  }, 60_000);

  it('sweep marks the page, so a new theme sweeps in from the left', async () => {
    await open(`/preview/scene/showcase?preset=${glass}&bare=1&sweep=1`);
    expect(document.documentElement.classList).toContain('docs-sweep');
  }, 60_000);

  it('without sweep the theme fades', async () => {
    await open(`/preview/scene/showcase?preset=${glass}`);
    expect(document.documentElement.classList).not.toContain('docs-sweep');
  }, 60_000);

  it('without bare the scrollbar stays', async () => {
    await open(`/preview/scene/wall?preset=${glass}`);
    expect(document.documentElement.style.scrollbarWidth).toBe('');
  }, 60_000);

  it('the look is on body, in place of the site style', async () => {
    await open(`/preview/scene/wall?preset=${glass}`);
    expect(document.body.classList.contains('theme-glass')).toBe(true);
    expect(document.body.classList.contains('theme-slate')).toBe(false);
  });

  it('the wall opens with the theme: its style and fonts named, its colors as swatches, on a color backdrop', async () => {
    const geist = encodePreset({ ...DEFAULT_PRESET, theme: 'glass', font: 'geist' });
    const { el, fixture } = await open(`/preview/scene/wall?preset=${geist}`);
    fixture.detectChanges();
    const first = el.querySelector('docs-scene-wall iv-card')!;
    expect(first.getAttribute('data-testid')).toBe('wall-specimen');
    expect(first.querySelector('iv-card-title')!.textContent).toContain('Glass, Geist');
    expect(first.querySelectorAll('li').length).toBe(12);
    expect(el.querySelector('docs-scene-wall > .docs-backdrop')).not.toBeNull();
  });

  it('the wall spaces its cards by its own width, and adds a column only when cards stay about 300 px wide', async () => {
    const { el, fixture } = await open(`/preview/scene/wall?preset=${glass}`);
    fixture.detectChanges();
    const columns = el.querySelector('[data-testid="wall-columns"]')!;
    expect(columns.className).toContain('gap-(--wall-gap)');
    expect(columns.className).toContain('@[82rem]:columns-4');
    expect(el.querySelector('docs-scene-wall')!.className).toContain('[--wall-gap:clamp(1rem,2.5cqi,2rem)]');
  });

  it('applies a look message from the same origin', async () => {
    await open(`/preview/scene/wall?preset=${glass}`);
    post(location.origin, clay);
    expect(document.body.classList.contains('theme-clay')).toBe(true);
  });

  it('ignores messages from other origins', async () => {
    await open(`/preview/scene/wall?preset=${glass}`);
    post('https://evil.test', clay);
    expect(document.body.classList.contains('theme-glass')).toBe(true);
  });

  // The parent answers with its current look: a look picked before the frame listened is not lost.
  it('tells the parent it is ready once it listens', async () => {
    const post = vi.spyOn(window.parent, 'postMessage');
    await open(`/preview/scene/wall?preset=${glass}`);
    expect(post).toHaveBeenCalledWith({ type: 'ivorie-preview-ready' }, location.origin);
    post.mockRestore();
  });

  // After a click in the frame its keys stay in the frame: pass the shortcuts up to the playground.
  it('passes single keys up to the parent, but not typing or keys in a menu', async () => {
    const post = vi.spyOn(window.parent, 'postMessage');
    await open(`/preview/scene/wall?preset=${glass}`);
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'F', bubbles: true }));
    expect(post).toHaveBeenCalledWith({ type: 'ivorie-preview-key', key: 'f' }, location.origin);
    post.mockClear();
    const input = document.createElement('input');
    const menu = document.createElement('div');
    menu.setAttribute('role', 'menu');
    document.body.append(input, menu);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', bubbles: true }));
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', ctrlKey: true, bubbles: true }));
    input.remove();
    menu.remove();
    expect(post).not.toHaveBeenCalled();
    post.mockRestore();
  });

  it('a block preview renders the block page, full bleed', async () => {
    const { el, fixture } = await open(`/preview/block/login-01?preset=${glass}`);
    await new Promise((r) => setTimeout(r, 50));
    await fixture.whenStable();
    expect(el.querySelector('app-login-01')).not.toBeNull();
    expect(el.querySelector('docs-preview')!.classList).not.toContain('docs-stage');
  }, 60_000);

  it('a demo preview renders one demo, centered and alone, for its thumbnail', async () => {
    const { el } = await open('/preview/demo/button');
    await new Promise((r) => setTimeout(r, 100));
    TestBed.tick();
    const host = el.querySelector('docs-preview')!;
    expect(host.className).toContain('justify-center');
    expect(host.querySelector('button[ivButton], button[data-slot="button"]')).not.toBeNull();
    // the demo stage rule, as on the doc pages: a shrunk host squashes w-full children
    expect(host.querySelector('.docs-demo')!.className).toContain('*:w-full');
    expect(el.querySelector('docs-site-header')).toBeNull();
  });

  it('a link inside a block stays in the frame route', async () => {
    const { el, fixture } = await open('/preview/block/sidebar-01/data-fetching');
    await new Promise((r) => setTimeout(r, 50));
    await fixture.whenStable();
    const active = el.querySelector('a[ivSidebarMenuButton][data-active]')!;
    expect(active.textContent!.trim()).toBe('Data Fetching');
    expect(active.getAttribute('href')).toBe('/preview/block/sidebar-01/data-fetching');
  }, 60_000);

  it('an unknown scene shows a not-found line', async () => {
    const { el } = await open('/preview/scene/nope');
    expect(el.textContent).toContain('Unknown preview');
  });

  // A light page: what is tested is the shell, and a heavy page's import (the changelog's charts) only adds minutes here.
  it('other pages keep the site shell', async () => {
    const { el } = await open('/not-found');
    expect(el.querySelector('docs-site-header')).not.toBeNull();
  });

  it('the showcase: the main parts of the wall in one fixed grid, for the Home hero', async () => {
    const { el } = await open('/preview/scene/showcase');
    const scene = el.querySelector('docs-scene-showcase')!;
    expect(scene).not.toBeNull();
    for (const part of ['iv-stat', 'iv-chart', 'iv-command', 'iv-prompt-input, [ivPromptInput]', 'iv-calendar', 'iv-input-otp', 'iv-table']) {
      expect(scene.querySelector(part), part).not.toBeNull();
    }
    // Not the playground wall: no theme specimen.
    expect(scene.querySelector('[data-testid="wall-specimen"]')).toBeNull();
    // One screen, never a scroll: the page is the frame's height and cuts what runs past it.
    const stage = el.querySelector('docs-preview')!;
    expect(stage.classList).toContain('h-svh');
    expect(stage.classList).toContain('overflow-hidden');
    expect(stage.classList).not.toContain('min-h-svh');
  });

  // The whole wall: axe needs longer than the default when the suite runs in full.
  it('has no axe violations', async () => {
    const { el } = await open('/preview/scene/wall');
    await expect(el).toHaveNoViolations();
  }, 60_000);


  it('a link to a fragment stays in the preview: the base href would load the site home in the frame', async () => {
    const { el } = await open('/preview/scene/showcase');
    const target = el.appendChild(document.createElement('section'));
    target.id = 'pricing';
    target.scrollIntoView = vi.fn();
    const click = (href: string) => {
      const a = el.appendChild(document.createElement('a'));
      a.setAttribute('href', href);
      const e = new MouseEvent('click', { bubbles: true, cancelable: true });
      a.dispatchEvent(e);
      return e.defaultPrevented;
    };
    expect(click('#')).toBe(true);
    expect(click('#pricing')).toBe(true);
    expect(target.scrollIntoView).toHaveBeenCalled();
    // Real paths are left alone.
    expect(click('/docs/installation')).toBe(false);
  });

  it('the showcase has no axe violations', async () => {
    const { el } = await open('/preview/scene/showcase');
    await expect(el).toHaveNoViolations();
  }, 60_000);
});

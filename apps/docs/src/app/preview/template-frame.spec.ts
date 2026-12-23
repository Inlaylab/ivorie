import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { THEMES } from '../../generated/looks';
import { encodePreset } from '../playground/preset-code';
import { Appearance } from '../shell/appearance';
import { TemplateFrame } from './template-frame';

@Component({
  imports: [TemplateFrame],
  template: `<docs-template-frame [name]="name()" [code]="code()" label="AI chat, live" />`,
})
class Host {
  readonly name = signal('ai-chat');
  readonly code = signal(encodePreset(THEMES.nacre));
}

/** What the frame holds once loaded: an app page, or the site's own 404 when no demo is built. */
function pageOf(body: string, url = 'http://localhost/demo/ai-chat/'): Document {
  const page = document.implementation.createHTMLDocument('Demo');
  page.body.className = 'theme-nacre';
  page.body.innerHTML = body;
  Object.defineProperty(page, 'URL', { value: url });
  return page;
}

async function render() {
  Object.defineProperty(document.defaultView!, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }),
  });
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const load = async (page: Document) => {
    const iframe = el.querySelector('iframe')!;
    Object.defineProperty(iframe, 'contentDocument', { configurable: true, value: page });
    iframe.dispatchEvent(new Event('load'));
    await fixture.whenStable();
  };
  return { fixture, el, load };
}

describe('TemplateFrame', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    localStorage.clear();
    document.documentElement.removeAttribute('style');
    document.documentElement.className = '';
    document.head.querySelectorAll('link').forEach((l) => l.remove());
  });

  it('puts the picked theme on the app in the frame: its class, its colors and its sheet, not on the site', async () => {
    const { fixture, el, load } = await render();
    expect(el.querySelector('iframe')!.getAttribute('src')).toBe('demo/ai-chat/');
    const page = pageOf('<app-root></app-root>');
    await load(page);
    fixture.componentInstance.code.set(encodePreset({ ...THEMES.clay, font: 'geist' }));
    await fixture.whenStable();
    expect([...page.body.classList]).toContain('theme-clay');
    expect([...page.body.classList]).not.toContain('theme-nacre');
    expect(page.body.style.getPropertyValue('--primary')).not.toBe('');
    // The frame has its own base address, so a relative link would look in demo/ai-chat/.
    expect(page.getElementById('docs-theme-clay')!.getAttribute('href')).toBe(new URL('theme-clay.css', document.baseURI).href);
    // The site has Geist itself; the app in the frame does not.
    expect(page.getElementById('docs-font-geist')).not.toBeNull();
    expect(document.getElementById('docs-theme-clay')).toBeNull();
    expect(document.body.className).not.toContain('theme-clay');
  });

  it('light and dark go both ways: the site sets the app, and the switch in the app sets the site', async () => {
    const { load } = await render();
    const appearance = TestBed.inject(Appearance);
    const page = pageOf('<app-root></app-root>');
    await load(page);
    appearance.setMode('dark');
    TestBed.tick();
    expect(page.documentElement.classList.contains('dark')).toBe(true);
    // The template reads this before its first paint.
    expect(JSON.parse(localStorage.getItem('iv-theme')!)).toMatchObject({ mode: 'dark' });
    window.dispatchEvent(new StorageEvent('storage', { key: 'iv-theme', newValue: '{"mode":"light","theme":""}' }));
    TestBed.tick();
    expect(appearance.dark()).toBe(false);
    expect(page.documentElement.classList.contains('dark')).toBe(false);
  });

  it('a demo that is not built shows the template picture', async () => {
    const { el, load } = await render();
    await load(pageOf('<app-root><div class="docs-shell"></div></app-root>'));
    expect(el.querySelector('iframe')).toBeNull();
    expect(el.querySelector('img')!.getAttribute('src')).toBe('thumbs/template/ai-chat-light.webp');
  });

  it('an empty frame before the page loads is not a missing demo', async () => {
    const { el, load } = await render();
    await load(pageOf('', 'about:blank'));
    expect(el.querySelector('iframe')).not.toBeNull();
  });
});

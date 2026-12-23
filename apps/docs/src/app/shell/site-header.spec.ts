import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { SiteHeader } from './site-header';

async function render(docs = false) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(SiteHeader);
  fixture.componentRef.setInput('docs', docs);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('SiteHeader', () => {
  it('the open section reads as ink text, no fill and no dot; the others stay quiet', async () => {
    @Component({ template: '' })
    class Blank {}
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'blocks', component: Blank }])] });
    await TestBed.inject(Router).navigateByUrl('/blocks');
    const fixture = TestBed.createComponent(SiteHeader);
    await fixture.whenStable();
    const links = [...(fixture.nativeElement as HTMLElement).querySelectorAll('nav[aria-label="Main"] a')];
    const blocks = links.find((a) => a.getAttribute('href') === '/blocks')!;
    expect(blocks.getAttribute('aria-current')).toBe('page');
    expect(links.filter((a) => a.classList.contains('docs-chosen'))).toEqual([]);
    expect(blocks.className).toContain('aria-[current=page]:text-foreground');
    expect(blocks.className).toContain('aria-[current=page]:font-medium');
    expect(blocks.querySelector('[data-testid="nav-mark"]')).toBeNull();
  });

  it('is the page banner, and GitHub waits for a wide screen so the links fit', async () => {
    const { el } = await render();
    expect(el.getAttribute('role')).toBe('banner');
    const github = el.querySelector(':scope > div > a[aria-label="Ivorie on GitHub"]')!;
    expect(github.className).toMatch(/hidden .*xl:inline-flex/);
  });

  it('reads Docs, Components, Blocks, Templates, Playground, Agents', async () => {
    const { el } = await render();
    const links = [...el.querySelectorAll('nav[aria-label="Main"] a')];
    expect(links.map((a) => a.textContent!.trim())).toEqual(['Docs', 'Components', 'Blocks', 'Templates', 'Playground', 'Agents']);
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/docs/installation', '/docs/components', '/blocks', '/docs/templates', '/playground', '/docs/mcp']);
  });

  it('on the MCP page Agents is the active link, not Docs', async () => {
    @Component({ template: '' })
    class Blank {}
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'docs/mcp', component: Blank }])] });
    await TestBed.inject(Router).navigateByUrl('/docs/mcp');
    const fixture = TestBed.createComponent(SiteHeader);
    fixture.componentRef.setInput('docs', true);
    await fixture.whenStable();
    const current = [...(fixture.nativeElement as HTMLElement).querySelectorAll('nav[aria-label="Main"] a[aria-current="page"]')];
    expect(current.map((a) => a.getAttribute('href'))).toEqual(['/docs/mcp']);
  });

  it('search says what it does and shows its shortcut from md up', async () => {
    const { el } = await render();
    const search = el.querySelector<HTMLButtonElement>('button[aria-keyshortcuts]')!;
    const label = search.querySelector('[data-testid="search-label"]')!;
    expect(label.textContent!.trim()).toBe('Search docs');
    // Read at every width, seen from md up. The visible text is the accessible name.
    expect(label.className).toContain('max-md:sr-only');
    expect(search.getAttribute('aria-label')).toBeNull();
    const kbd = search.querySelector('kbd')!;
    expect(kbd.textContent!.trim()).toBe('Ctrl K');
  });

  it('has no Buy Me a Coffee link: support lives in the footer and the close, not the header', async () => {
    const { el } = await render();
    expect(el.querySelector('a[href*="buymeacoffee"]')).toBeNull();
  });

  it('the menu is a native dialog: no overlay code in the first load', async () => {
    const { el } = await render();
    const dialog = el.querySelector('dialog#site-menu')!;
    expect(dialog).not.toBeNull();
    expect(el.querySelector('button[aria-label="Menu"]')!.getAttribute('aria-controls')).toBe('site-menu');
  });

  it('has one menu button on every page, and it says its state', async () => {
    const { el, fixture } = await render();
    const menu = el.querySelector<HTMLButtonElement>('button[aria-label="Menu"]')!;
    expect(menu).not.toBeNull();
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    menu.click();
    await fixture.whenStable();
    expect(menu.getAttribute('aria-expanded')).toBe('true');
  });

  it('a menu link closes the menu, even to the page you are on (no navigation event)', async () => {
    const { el, fixture } = await render();
    el.querySelector<HTMLButtonElement>('button[aria-label="Menu"]')!.click();
    await fixture.whenStable();
    const dialog = el.querySelector<HTMLDialogElement>('dialog#site-menu')!;
    expect(dialog.open).toBe(true);
    const github = dialog.querySelector<HTMLAnchorElement>('a[href^="https://github.com"]')!;
    github.addEventListener('click', (e) => e.preventDefault());
    github.click();
    await fixture.whenStable();
    expect(dialog.open).toBe(false);
  });

  it('the menu lists Docs, Components, Blocks, Playground, Agents, Changelog and GitHub', async () => {
    const { el, fixture } = await render();
    el.querySelector<HTMLButtonElement>('button[aria-label="Menu"]')!.click();
    await fixture.whenStable();
    const overlay = el.querySelector('dialog#site-menu')!;
    const hrefs = [...overlay.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    for (const href of ['/docs/installation', '/docs/components', '/blocks', '/playground', '/docs/mcp', '/changelog', 'https://github.com/Inlaylab/ivorie']) {
      expect(hrefs, href).toContain(href);
    }
  });

  it('on docs pages the menu also carries the docs nav', async () => {
    const { el, fixture } = await render(true);
    el.querySelector<HTMLButtonElement>('button[aria-label="Menu"]')!.click();
    await fixture.whenStable();
    const overlay = el.querySelector('dialog#site-menu')!;
    expect(overlay.querySelector('nav[aria-label="Docs"]')).not.toBeNull();
  });
});

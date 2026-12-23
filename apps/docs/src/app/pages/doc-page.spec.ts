import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import DocPageView from './doc-page';
import { loadDocPage } from './doc-page.resolver';
import { PAGES } from '../../generated/pages';

async function render(slug: string) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const data = await loadDocPage(PAGES.find((p) => p.slug === slug)!);
  const fixture = TestBed.createComponent(DocPageView);
  fixture.componentRef.setInput('page', data);
  await fixture.whenStable();
  return { el: fixture.nativeElement as HTMLElement, data };
}

describe('DocPage', () => {
  it('offers the page as Markdown, fetched from docs/<slug>.md on click', async () => {
    const { el } = await render('tabs');
    const button = el.querySelector('[data-copy-page] button')!;
    expect(button.textContent?.trim()).toBe('Copy as Markdown');
    const fetch = vi.fn(async () => new Response('# Tabs\n'));
    vi.stubGlobal('fetch', fetch);
    const write = vi.fn(async (items: { data: Promise<Blob> }[]) => void (await items[0].data));
    Object.defineProperty(navigator, 'clipboard', { value: { write }, configurable: true });
    vi.stubGlobal('ClipboardItem', class { readonly data: Promise<Blob>; constructor(i: Record<string, Promise<Blob>>) { this.data = i['text/plain']; } });
    (button as HTMLButtonElement).click();
    await vi.waitFor(() => expect(write).toHaveBeenCalled());
    expect(String((fetch.mock.calls[0] as unknown[])[0])).toBe(new URL('docs/tabs.md', document.baseURI).href);
    vi.unstubAllGlobals();
  });

  it('opens the page in an AI chat with only its public address', async () => {
    const { el } = await render('tabs');
    el.querySelector<HTMLButtonElement>('button[aria-label="More page actions"]')!.click();
    await TestBed.inject(ApplicationRef).whenStable();
    const links = [...document.querySelectorAll<HTMLAnchorElement>('[role="menuitem"] a')];
    expect(links.map((a) => a.textContent!.trim())).toEqual(['View as Markdown', 'Open in Claude', 'Open in ChatGPT']);
    expect(links[0].getAttribute('href')).toBe('docs/tabs.md');
    for (const a of links.slice(1)) {
      const url = new URL(a.href);
      expect([...url.searchParams.keys()]).toEqual(['q']);
      expect(url.searchParams.get('q')).toBe('Read https://inlaylab.github.io/ivorie/docs/tabs.md so I can ask questions about it.');
    }
    expect(links.map((a) => a.rel)).toEqual(['noreferrer', 'noreferrer', 'noreferrer']);
  });

  it('on phones the page actions menu is a 44px target, like the copy button', async () => {
    const { el } = await render('tabs');
    expect(el.querySelector('button[aria-label="More page actions"]')!.classList).toContain('max-md:after:-inset-2');
  });

  it('opens with the shared page header: title, lead, import line and Copy as Markdown', async () => {
    const { el } = await render('tabs');
    expect(el.querySelector('docs-page-header h1')!.textContent!.trim()).toBe('Tabs');
    const actions = el.querySelector('[data-slot=page-header-actions]')!;
    expect(actions.querySelector('docs-command[data-entry]')).not.toBeNull();
    expect(actions.querySelector('[data-copy-page]')).not.toBeNull();
  });

  it('a component page header jumps to its API', async () => {
    const { el } = await render('tabs');
    const api = el.querySelector<HTMLAnchorElement>('[data-slot=page-header-actions] a[data-testid="api-jump"]')!;
    expect(api.getAttribute('href')).toMatch(/#api$/);
    expect(api.textContent!.trim()).toBe('API');
  });

  it('a guide without an API section has no API jump', async () => {
    const { el } = await render('installation');
    expect(el.querySelector('[data-testid="api-jump"]')).toBeNull();
  });

  it('the side table of contents is plain links, no rail', async () => {
    const { el } = await render('installation');
    const list = el.querySelector('aside docs-toc ul')!;
    expect(list.className).not.toContain('border');
  });

  it('each demo stands on the default theme, with no outline around it', async () => {
    const { el } = await render('tabs');
    const frame = el.querySelector('docs-demo-frame')!;
    expect(frame.className).not.toMatch(/docs-pane|border/);
    expect(frame.querySelector('.docs-demo')!.classList).toContain('theme-nacre');
  });

  it('the last page has only a Previous link', async () => {
    const { el } = await render(PAGES.at(-1)!.slug);
    const links = [...el.querySelectorAll('nav[aria-label="Pages"] > a')];
    expect(links.map((a) => a.textContent)).toEqual([expect.stringContaining('Previous')]);
  });

  it('shows Previous and Next as two text links, no boxes', async () => {
    const { el } = await render('tabs');
    const pager = el.querySelector('nav[aria-label="Pages"]')!;
    expect(pager.outerHTML).not.toMatch(/border|bg-\(/);
    const cells = [...pager.querySelectorAll(':scope > a')];
    expect(cells.length).toBe(2);
    expect(cells.map((c) => c.textContent)).toEqual([expect.stringContaining('Previous'), expect.stringContaining('Next')]);
  });
  // Text keeps a 70ch measure from styles.css (`.docs-prose > :not(pre, table)`); the block itself is
  // unbounded, so code blocks are as wide as the demos and the install box.
  it('lets prose blocks span the column, so code is as wide as the demos', async () => {
    const { el } = await render('installation');
    const prose = el.querySelectorAll('.docs-prose');
    expect(prose.length).toBeGreaterThan(0);
    for (const p of prose) expect([p.className.includes('max-w-none'), p.className.includes('max-w-[70ch]')]).toEqual([true, false]);
  });

  it('below xl the table of contents folds into a details element at the top', async () => {
    const { el, data } = await render('installation');
    const folded = el.querySelector<HTMLDetailsElement>('details[data-toc]')!;
    expect(folded).not.toBeNull();
    expect(folded.className).toContain('xl:hidden');
    // A flat pane, no outline.
    expect(folded.className).toContain('docs-pane');
    expect(folded.className).not.toMatch(/border/);
    expect(folded.querySelector('summary')!.className).toContain('min-h-10');
    expect(folded.querySelector('summary')!.textContent).toContain('On this page');
    expect(folded.querySelectorAll('a').length).toBe(data.page.toc.length);
  });

  it('renders title, entry chip, demo frames and toc links', async () => {
    const { el, data } = await render('tabs');
    expect(el.querySelector('h1')?.textContent).toContain('Tabs');
    expect(el.querySelector('[data-entry]')?.textContent).toContain("import { IV_TABS_IMPORTS } from '@inlaylab/ivorie/tabs';");
    const demoSegments = data.page.segments.filter((s) => s.kind === 'demo').length;
    expect(el.querySelectorAll('docs-demo-frame').length).toBe(demoSegments);
    expect(el.querySelector('docs-install')?.textContent).toContain('npx ivorie@2.0 add tabs');
    for (const item of data.page.toc) {
      expect(el.querySelector(`a[href$="#${item.id}"]`), item.id).not.toBeNull();
    }
  });

  it('shows preview and code together; long code starts collapsed and expands', async () => {
    const { el } = await render('dialog');
    const frame = el.querySelector('docs-demo-frame')!;
    expect(frame.querySelector('[role="tablist"]')).toBeNull();
    expect(frame.querySelector('.docs-preview')).not.toBeNull();
    expect(frame.querySelector('.docs-code .shiki')).not.toBeNull();
    const longFrame = [...el.querySelectorAll('docs-demo-frame')].find((f) => f.querySelector('[aria-controls]'))!;
    const button = longFrame.querySelector<HTMLButtonElement>('button[aria-controls]')!;
    expect(button.textContent).toContain('Expand');
    expect(longFrame.querySelector('[data-collapsed]')).not.toBeNull();
    button.click();
    await TestBed.inject(ApplicationRef).whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(longFrame.querySelector('[data-collapsed]')).toBeNull();
  });

  it('rebuilds demo frames when the page changes', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DocPageView);
    fixture.componentRef.setInput('page', await loadDocPage(PAGES.find((p) => p.slug === 'tabs')!));
    await fixture.whenStable();
    const before = fixture.nativeElement.querySelector('docs-demo-frame');
    const button = await loadDocPage(PAGES.find((p) => p.slug === 'button')!);
    fixture.componentRef.setInput('page', button);
    await fixture.whenStable();
    const frames = fixture.nativeElement.querySelectorAll('docs-demo-frame');
    expect(frames.length).toBe(button.page.segments.filter((s) => s.kind === 'demo').length);
    expect(frames[0]).not.toBe(before);
  });

  it('renders a guide without an entry chip', async () => {
    const { el } = await render('installation');
    expect(el.querySelector('h1')?.textContent).toContain('Installation');
    expect(el.querySelector('[data-entry]')).toBeNull();
  });

  it('renders the not-found view when the resolver finds no page (H9)', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DocPageView);
    fixture.componentRef.setInput('page', null);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('docs-not-found')).not.toBeNull();
    expect(el.querySelector('h1')?.textContent).toContain('This page does not exist');
  });

  it('has no axe violations', async () => {
    const { el } = await render('tabs');
    await expect(el).toHaveNoViolations();
  }, 30_000); // axe over the whole page with tabs and code blocks.
});

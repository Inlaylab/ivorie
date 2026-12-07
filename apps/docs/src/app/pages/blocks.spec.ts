import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it } from 'vitest';
import { BLOCKS } from '../../generated/blocks';
import BlocksPage from './blocks';

async function render(url = '/blocks') {
  Object.defineProperty(document.defaultView!, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }),
  });
  TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'blocks', component: BlocksPage }])] });
  const harness = await RouterTestingHarness.create(url);
  await harness.fixture.whenStable();
  return { el: harness.routeNativeElement!, harness };
}

const titles = (el: HTMLElement) => [...el.querySelectorAll('docs-block-showcase h2')].map((h) => h.textContent!.trim());

describe('BlocksPage', () => {
  it('filters with the shared segmented control', async () => {
    const { el } = await render();
    const nav = el.querySelector('nav[aria-label="Block categories"]')!;
    expect(nav.classList).toContain('docs-seg');
    expect(nav.querySelector('[aria-current=page]')!.textContent!.trim()).toBe('Featured');
    expect(nav.innerHTML).not.toMatch(/bg-primary/);
  });

  it('sits on the rails; each block opens with a divider and its preview in a square hairline frame', async () => {
    const { el } = await render();
    expect(el.querySelector('.docs-rail')).not.toBeNull();
    expect(el.querySelector('docs-page-header h1')!.textContent!.trim()).toBe('Blocks');
    const showcases = [...el.querySelectorAll('docs-block-showcase')];
    expect(showcases.length).toBeGreaterThan(0);
    for (const s of showcases) {
      expect(s.classList).toContain('docs-sec');
      const frame = s.querySelector('[data-testid="preview-pane"]')!;
      expect(frame.className).toContain('docs-pane');
      expect(frame.className).not.toMatch(/rounded/);
    }
  });
  it('opens on Featured: one block per kind', async () => {
    const { el } = await render();
    expect(el.querySelector('h1')!.textContent).toContain('Blocks');
    expect(el.querySelector('[aria-current="page"]')!.textContent!.trim()).toBe('Featured');
    expect(titles(el)).toEqual(['Login 01', 'Signup 01', 'Sidebar 01', 'Dashboard 01']);
  });

  it('a category tab filters the blocks and lives in the URL', async () => {
    const { el } = await render('/blocks?category=login');
    expect(el.querySelector('[aria-current="page"]')!.textContent!.trim()).toBe('Login');
    expect(titles(el)).toEqual(['Forgot password 01', 'Login 01', 'Login 02', 'Login 03', 'Login 04', 'Login 05', 'Magic link 01', 'Two-factor 01', 'Verify 01']);
    expect(el.querySelector('a[href="/blocks?category=sidebar"]')).not.toBeNull();
  });

  it('has a tab for each block category, from block meta, each linkable and none empty', async () => {
    const { el, harness } = await render();
    const tabs = [...el.querySelectorAll<HTMLAnchorElement>('nav[aria-label="Block categories"] a')];
    const categories = [...new Set(BLOCKS.map((b) => b.category))];
    expect(tabs.length).toBe(categories.length + 1);
    for (const c of categories) {
      expect(tabs.some((t) => t.getAttribute('href') === `/blocks?category=${c}`), c).toBe(true);
      await harness.navigateByUrl(`/blocks?category=${c}`);
      await harness.fixture.whenStable();
      expect(titles(el)).toEqual(BLOCKS.filter((b) => b.category === c).map((b) => b.title));
    }
  });

  it('wraps the category tabs, so a phone shows every one', async () => {
    const { el } = await render('/blocks?category=ai');
    const nav = el.querySelector('nav[aria-label="Block categories"]')!;
    expect(nav.classList).toContain('flex-wrap');
    expect(nav.classList).not.toContain('overflow-x-auto');
  });

  it('an unknown category gives Featured', async () => {
    const { el } = await render('/blocks?category=nope');
    expect(titles(el).length).toBe(4);
  });

  it('each block has a toolbar: view, open, reload and its add command', async () => {
    const { el, harness } = await render();
    const first = el.querySelector('docs-block-showcase')!;
    expect(first.querySelector('[data-testid="command"] [data-slot=command-value]')!.textContent!.trim()).toBe('npx ivorie@1.8 add login-01');
    expect(first.querySelector('[data-testid="open"]')!.getAttribute('href')).toMatch(/^preview\/block\/login-01\?preset=ivp1_/);
    expect(first.querySelector('[data-testid="reload"]')).not.toBeNull();
    first.querySelector<HTMLInputElement>('input[name="login-01-view"][value="code"]')!.click();
    await harness.fixture.whenStable();
    await new Promise((r) => setTimeout(r, 50));
    await harness.fixture.whenStable();
    expect([...first.querySelectorAll('[data-testid="file"]')].map((f) => f.textContent!.trim())).toEqual([
      'components/login-form.ts',
      'login-01.ts',
    ]);
  });

  it('has no axe violations', async () => {
    const { el } = await render();
    await expect(el).toHaveNoViolations();
  });
});

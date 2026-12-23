import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it } from 'vitest';
import { BLOCKS } from '../../generated/blocks';
import BlocksPage from './blocks';

async function render(url = '/blocks') {
  TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'blocks', component: BlocksPage }])] });
  const harness = await RouterTestingHarness.create(url);
  await harness.fixture.whenStable();
  return { el: harness.routeNativeElement!, harness };
}

const titles = (el: HTMLElement) => [...el.querySelectorAll('[data-testid="block-title"]')].map((h) => h.textContent!.trim());
const nav = (el: HTMLElement) => el.querySelector('nav[aria-label="Block categories"]')!;
const current = (el: HTMLElement) => nav(el).querySelector('[aria-current="page"] [data-testid="name"]')!.textContent!.trim();

async function search(el: HTMLElement, text: string, stable: () => Promise<unknown>) {
  const input = el.querySelector<HTMLInputElement>('input[type="search"]')!;
  input.value = text;
  input.dispatchEvent(new Event('input'));
  await stable();
}

describe('BlocksPage', () => {
  it('shows every block as a thumbnail that opens its page', async () => {
    const { el } = await render();
    expect(el.querySelector('h1')!.textContent).toContain('Blocks');
    expect(current(el)).toBe('All blocks');
    expect(titles(el)).toEqual(BLOCKS.map((b) => b.title));
    const first = el.querySelector('[data-testid="blocks-grid"] a')!;
    expect(first.getAttribute('href')).toBe(`/blocks/${BLOCKS[0].name}`);
    expect(first.querySelector('img')!.getAttribute('src')).toBe(`thumbs/block/${BLOCKS[0].name}-light.webp`);
    // Pictures only: no live block and no frame in the gallery.
    expect(el.querySelector('iframe')).toBeNull();
  });

  it('lists each category with its count, grouped by what you build', async () => {
    const { el } = await render();
    const categories = [...new Set(BLOCKS.map((b) => b.category))];
    expect(nav(el).querySelectorAll('a').length).toBe(categories.length + 1);
    for (const c of categories) {
      const link = nav(el).querySelector(`a[href="/blocks?category=${c}"]`)!;
      expect(link.querySelector('[data-testid="count"]')!.textContent!.trim(), c).toBe(String(BLOCKS.filter((b) => b.category === c).length));
    }
    const groups = [...nav(el).querySelectorAll('[role=group]')];
    expect(groups.map((g) => g.querySelector('p')!.textContent!.trim())).toEqual(['Apps', 'Accounts', 'Websites']);
  });

  it('a category filters the grid and lives in the URL', async () => {
    const { el } = await render('/blocks?category=login');
    expect(current(el)).toBe('Login');
    expect(titles(el)).toEqual(BLOCKS.filter((b) => b.category === 'login').map((b) => b.title));
  });

  it('an unknown category gives all blocks', async () => {
    const { el } = await render('/blocks?category=nope');
    expect(titles(el).length).toBe(BLOCKS.length);
  });

  it('phones pick the category from a select', async () => {
    const { el, harness } = await render();
    const select = el.querySelector<HTMLSelectElement>('select')!;
    expect(select.closest('.lg\\:hidden')).not.toBeNull();
    select.value = 'pricing';
    select.dispatchEvent(new Event('change'));
    await harness.fixture.whenStable();
    expect(titles(el)).toEqual(BLOCKS.filter((b) => b.category === 'pricing').map((b) => b.title));
  });

  it('searches titles, descriptions and tags', async () => {
    const { el, harness } = await render();
    const stable = () => harness.fixture.whenStable();
    await search(el, 'LOGIN 01', stable);
    expect(titles(el)).toContain('Login 01');
    // A tag of login-01 that is not in its title.
    await search(el, 'sign in', stable);
    expect(titles(el)).toContain('Login 01');
    expect(el.querySelector('[data-testid="result-count"]')!.textContent!.trim()).toBe(`${titles(el).length} blocks`);
  });

  it('a search with no match says so and can be cleared', async () => {
    const { el, harness } = await render('/blocks?category=login');
    await search(el, 'zzzz', () => harness.fixture.whenStable());
    expect(titles(el)).toEqual([]);
    const empty = el.querySelector('[data-testid="empty"]')!;
    expect(empty.textContent).toContain('No block matches “zzzz” in Login.');
    empty.querySelector('button')!.click();
    await harness.fixture.whenStable();
    expect(titles(el).length).toBeGreaterThan(0);
    expect(el.querySelector<HTMLInputElement>('input[type="search"]')!.value).toBe('');
  });

  it('a search with no match in a category offers the same search in every block', async () => {
    const { el, harness } = await render('/blocks?category=login');
    await search(el, 'kanban', () => harness.fixture.whenStable());
    expect(titles(el)).toEqual([]);
    const all = el.querySelector<HTMLAnchorElement>('[data-testid="empty"] a[data-testid="search-all"]')!;
    expect(all.getAttribute('href')).toBe('/blocks');
    expect(all.textContent!.trim()).toBe('Search all blocks');
  });

  it('has no axe violations', async () => {
    const { el } = await render('/blocks?category=login');
    await expect(el).toHaveNoViolations();
  });
});

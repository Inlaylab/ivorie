import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import ComponentsPage from './components';
import { PAGES } from '../../generated/pages';
import { GROUPS } from '../shell/site-nav';

const COMPONENT_SLUGS = new Set(PAGES.filter((p) => p.section === 'component').map((p) => p.slug));

async function render() {
  Object.defineProperty(document.defaultView!, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }),
  });
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(ComponentsPage);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const filter = async (text: string) => {
    const input = el.querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  return { el, fixture, filter };
}

describe('ComponentsPage', () => {
  it('shows one cell per component page, linking to it', async () => {
    const { el } = await render();
    const components = PAGES.filter((p) => p.section === 'component');
    const section = el.querySelector('[data-testid="components-section"]')!;
    const hrefs = [...section.querySelectorAll('li a')].map((a) => a.getAttribute('href'));
    expect([...hrefs].sort()).toEqual(components.map((p) => `/docs/${p.slug}`).sort());
  });

  it('groups components by family, as the side nav does, with a count each', async () => {
    const { el } = await render();
    const families = GROUPS.filter((g) => g.pages.some((p) => COMPONENT_SLUGS.has(p.slug)));
    const groups = [...el.querySelectorAll('[data-testid="family"]')];
    expect(groups.map((g) => g.querySelector('h3')!.textContent!.trim())).toEqual(families.map((f) => f.label));
    groups.forEach((g, i) => {
      const n = families[i].pages.filter((p) => COMPONENT_SLUGS.has(p.slug)).length;
      expect(g.querySelectorAll('li a').length).toBe(n);
      expect(g.querySelector('[data-testid="family-count"]')!.textContent!.trim()).toBe(String(n));
    });
  });

  it('the filter keeps names and descriptions that match, with the count and only the groups that still have a page', async () => {
    const { el, filter } = await render();
    const all = PAGES.filter((p) => p.section === 'component' || p.section === 'charts');
    const count = () => el.querySelector('[data-testid="result-count"]')!.textContent!.trim();
    const hrefs = () => [...el.querySelectorAll('[data-testid$="-section"] li a')].map((a) => a.getAttribute('href')).sort();
    expect(count()).toBe(`${all.length} pages`);

    // A word from a description finds its page too.
    for (const text of ['Dialog', 'keyboard']) {
      await filter(` ${text} `);
      const want = all.filter((p) => `${p.title} ${p.description}`.toLowerCase().includes(text.toLowerCase()));
      expect(want.length, text).toBeGreaterThan(0);
      expect(hrefs()).toEqual(want.map((p) => `/docs/${p.slug}`).sort());
      expect(count()).toBe(`${want.length} ${want.length === 1 ? 'page' : 'pages'}`);
      const groups = [...el.querySelectorAll('[data-testid="family"] h3')].map((h) => h.textContent!.trim());
      const jumps = [...el.querySelectorAll('nav[aria-label="Component groups"] a')].map((a) => a.textContent!.trim());
      expect(jumps.filter((j) => j !== 'Charts')).toEqual(groups);
    }
  });

  it('a short group name is still a 44px wide target ("AI")', async () => {
    const { el } = await render();
    for (const a of el.querySelectorAll('nav[aria-label="Component groups"] a')) expect(a.className).toContain('min-w-11');
  });

  it('a filter that finds nothing says so, and clears', async () => {
    const { el, fixture, filter } = await render();
    await filter('zzzz-nothing');
    expect(el.querySelectorAll('[data-testid$="-section"]').length).toBe(0);
    const empty = el.querySelector('[data-testid="empty"]')!;
    expect(empty.textContent).toContain('zzzz-nothing');
    empty.querySelector('button')!.click();
    await fixture.whenStable();
    expect(el.querySelector('[data-testid="empty"]')).toBeNull();
    expect(el.querySelector('[data-testid="components-section"]')).not.toBeNull();
  });

  it('has no theme wall: themes live on the playground, one link away', async () => {
    const { el } = await render();
    expect(el.querySelector('docs-scene-wall, docs-theme-picker')).toBeNull();
    expect(el.querySelector('a[href="/playground"]')).not.toBeNull();
  });

  it('shows a thumbnail above each name', async () => {
    const { el } = await render();
    for (const a of el.querySelectorAll('[data-testid$="-section"] li a')) {
      const slug = a.getAttribute('href')!.replace('/docs/', '');
      expect(a.firstElementChild!.tagName).toBe('DOCS-THUMB');
      expect(a.querySelector('img')!.getAttribute('src')).toBe(`thumbs/demo/${slug}-light.webp`);
    }
  });

  it('shows the chart example pages after the components, in their own section', async () => {
    const { el } = await render();
    const charts = PAGES.filter((p) => p.section === 'charts');
    const all = el.querySelector('[data-testid="components-section"]')!;
    const section = el.querySelector('[data-testid="charts-section"]')!;
    const hrefs = [...section.querySelectorAll('li a')].map((a) => a.getAttribute('href'));
    expect(charts.length).toBeGreaterThan(0);
    expect(hrefs).toEqual(charts.map((p) => `/docs/${p.slug}`));
    expect(all.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('has no axe violations', async () => {
    const { el } = await render();
    await expect(el).toHaveNoViolations();
  }, 60_000);
});

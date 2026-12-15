import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../app';
import { routes } from '../app.routes';
import { THEMES } from '../../generated/looks';
import { encodePreset } from '../playground/preset-code';

/** The whole site at a URL: App with its shell, routed like the real thing. */
async function open(url: string) {
  Object.defineProperty(document.defaultView!, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }),
  });
  TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  const fixture = TestBed.createComponent(App);
  const router = TestBed.inject(Router);
  await router.navigateByUrl(url);
  await fixture.whenStable();
  fixture.detectChanges();
  await fixture.whenStable();
  return { el: fixture.nativeElement as HTMLElement, fixture, router };
}

const option = (label: string) => [...document.querySelectorAll<HTMLElement>('[role="option"]')].find((o) => o.textContent!.trim() === label)!;

describe('ViewPage', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    document.documentElement.removeAttribute('style');
    document.documentElement.className = '';
    localStorage.clear();
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = ''));
  });

  it('a block fills the tab under one bar, in the theme of the address, with no site header', async () => {
    const code = encodePreset(THEMES.clay);
    const { el } = await open(`/view/block/login-01?preset=${code}`);
    expect(el.querySelector('docs-site-header')).toBeNull();
    expect(el.querySelector('[data-testid="view-bar"] h1 a')!.getAttribute('href')).toBe('/blocks/login-01');
    expect(el.querySelector('iframe')!.getAttribute('src')).toMatch(/^preview\/block\/login-01\?preset=ivp1_/);
    expect(el.querySelector('[data-testid="theme-select"]')!.textContent).toContain('Clay');
  }, 60_000);

  it('theme, shape and accent change the screen and the address', async () => {
    const { el, fixture, router } = await open('/view/block/login-01');
    const pick = async (trigger: string, label: string) => {
      el.querySelector<HTMLElement>(`${trigger} [data-slot="select-trigger"]`)!.click();
      await fixture.whenStable();
      option(label).click();
      await fixture.whenStable();
    };
    await pick('[data-testid="theme-select"]', 'Bento');
    expect(router.url).toBe(`/view/block/login-01?preset=${encodePreset(THEMES.bento)}`);
    await pick('[data-testid="bar-accent"]', 'Red');
    const shape = (name: string) => el.querySelector<HTMLInputElement>(`input[name="view-shape"][value="${name}"]`)!;
    expect(shape('default').checked).toBe(true);
    shape('sharp').click();
    await fixture.whenStable();
    expect(router.url).toBe(`/view/block/login-01?preset=${encodePreset({ ...THEMES.bento, accent: 'red', radius: 'none' })}`);
    // Back to the theme's own corners; the accent stays.
    shape('default').click();
    await fixture.whenStable();
    expect(router.url).toBe(`/view/block/login-01?preset=${encodePreset({ ...THEMES.bento, accent: 'red' })}`);
  }, 60_000);

  it('Get code gives the commands for the theme you see', async () => {
    const { el, fixture } = await open(`/view/template/dashboard?preset=${encodePreset(THEMES.clay)}`);
    expect(el.querySelector('iframe')!.getAttribute('src')).toBe('demo/dashboard/');
    el.querySelector<HTMLElement>('[data-testid="get-code"]')!.click();
    await fixture.whenStable();
    const commands = [...document.querySelectorAll('[data-testid="steps"] [data-slot="command-value"]')].map((c) => c.textContent!.trim());
    expect(commands).toEqual(['npx ivorie@2.0 create my-admin --template dashboard', `npx ivorie@2.0 apply ${encodePreset(THEMES.clay)}`]);
  }, 60_000);

  it('an unknown name says so and leads to the blocks', async () => {
    const { el } = await open('/view/block/nope');
    expect(el.querySelector('h1')!.textContent).toBe('No such screen');
    expect(el.querySelector('main a')!.getAttribute('href')).toBe('/blocks');
  });

  it('has no axe violations', async () => {
    const { el } = await open('/view/block/login-01');
    await expect(el).toHaveNoViolations();
  }, 60_000);
});

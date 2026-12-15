import { Component, ElementRef, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { THEME_INFO, THEME_ORDER } from '../../generated/looks';
import { PlaygroundLook } from '../playground/playground-look';
import { HeroThemes, TOUR_STEP_MS } from './hero-themes';

@Component({
  imports: [HeroThemes],
  providers: [PlaygroundLook],
  template: `<section><docs-hero-themes [look]="look" [root]="root" /><button type="button" data-testid="outside">Outside</button></section>`,
})
class Host {
  readonly look = inject(PlaygroundLook);
  readonly root: HTMLElement = inject(ElementRef).nativeElement;
}

type Entry = { isIntersecting: boolean; intersectionRatio: number; intersectionRect?: { height: number }; rootBounds?: { height: number } | null };
let intersect: ((visible: boolean, entry?: Partial<Entry>) => void) | undefined;

async function render({ reduce = false, observer = true } = {}) {
  Object.defineProperty(document.defaultView!, 'matchMedia', {
    configurable: true,
    value: (q: string) => ({ matches: reduce && q.includes('reduce'), addEventListener: () => {}, removeEventListener: () => {} }),
  });
  intersect = undefined;
  if (observer) {
    globalThis.IntersectionObserver = class {
      constructor(private readonly cb: (e: Entry[]) => void) {}
      // Keeps the observer of the hero; the border beam watches its own box.
      observe(el: Element) {
        if (!el.closest('docs-hero-themes')) intersect = (v, entry) => this.cb([{ isIntersecting: v, intersectionRatio: v ? 0.6 : 0, ...entry }]);
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
  } else {
    delete (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver;
  }
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const look = fixture.componentInstance.look;
  const theme = () => look.themeName() ?? '';
  const tick = (ms: number) => {
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
  };
  return { el, fixture, look, theme, tick };
}

// After render(): jsdom's requestAnimationFrame runs on setTimeout, so faking it first stops Angular's first render.
const fakeTimeouts = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
const realObserver = globalThis.IntersectionObserver;

describe('HeroThemes', () => {
  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
    globalThis.IntersectionObserver = realObserver;
  });

  it('one radio per theme, in order, in a group named Theme', async () => {
    const { el } = await render();
    const group = el.querySelector('[role=radiogroup][aria-label=Theme]')!;
    const labels = [...group.querySelectorAll('label')].map((l) => l.textContent!.trim());
    expect(labels).toEqual(THEME_ORDER.map((n) => THEME_INFO[n].label));
    const radios = [...group.querySelectorAll<HTMLInputElement>('input[type=radio]')];
    expect(radios.length).toBe(8);
    expect(new Set(radios.map((r) => r.name)).size).toBe(1);
    expect(radios.find((r) => r.checked)!.value).toBe('nacre');
  });

  it('a pick sets the theme and stops the tour', async () => {
    const { el, fixture, theme, tick } = await render();
    fakeTimeouts();
    intersect!(true);
    el.querySelector<HTMLInputElement>('input[value=clay]')!.click();
    fixture.detectChanges();
    expect(theme()).toBe('clay');
    tick(10_000);
    expect(theme()).toBe('clay');
  });

  it('the tour plays every theme once when the hero comes into view, then rests on the first', async () => {
    const { theme, tick } = await render();
    fakeTimeouts();
    tick(10_000);
    expect(theme()).toBe('nacre');
    intersect!(true);
    const seen: string[] = [];
    for (let i = 0; i < THEME_ORDER.length; i++) {
      tick(TOUR_STEP_MS);
      seen.push(theme());
    }
    expect(seen).toEqual([...THEME_ORDER.slice(1), THEME_ORDER[0]]);
    tick(10_000);
    expect(theme()).toBe('nacre');
  });

  it('on a short screen the tour starts when the hero fills most of it', async () => {
    const { theme, tick } = await render();
    fakeTimeouts();
    intersect!(true, { intersectionRatio: 0.25, intersectionRect: { height: 380 }, rootBounds: { height: 390 } });
    const first = theme();
    tick(TOUR_STEP_MS);
    expect(theme()).not.toBe(first);
  });

  it('the tour never starts with reduced motion', async () => {
    const { el, theme, tick } = await render({ reduce: true });
    fakeTimeouts();
    intersect?.(true);
    tick(10_000);
    expect(theme()).toBe('nacre');
    expect(el.querySelector('[data-testid=tour-progress]')).toBeNull();
  });

  it.each([
    ['a pointer down in the hero', (el: HTMLElement) => el.querySelector('[data-testid=outside]')!.dispatchEvent(new Event('pointerdown', { bubbles: true }))],
    ['focus in the hero', (el: HTMLElement) => el.querySelector<HTMLElement>('[data-testid=outside]')!.focus()],
    ['a key in the hero', (el: HTMLElement) => el.querySelector('[data-testid=outside]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }))],
    ['Pause', (el: HTMLElement) => el.querySelector<HTMLButtonElement>('[data-testid=tour-toggle]')!.click()],
    ['a hidden tab', () => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
    }],
    ['scrolling away', () => intersect!(false)],
  ])('%s stops the tour', async (_, act) => {
    const { el, fixture, theme, tick } = await render();
    fakeTimeouts();
    try {
      intersect!(true);
      tick(TOUR_STEP_MS);
      act(el);
      fixture.detectChanges();
      const at = theme();
      tick(10_000);
      expect(theme()).toBe(at);
    } finally {
      delete (document as { visibilityState?: unknown }).visibilityState;
    }
  });

  it('Pause and Play: the button says what it does, and Play goes on from the shown theme', async () => {
    const { el, fixture, theme, tick } = await render();
    fakeTimeouts();
    intersect!(true);
    tick(TOUR_STEP_MS);
    const toggle = el.querySelector<HTMLButtonElement>('[data-testid=tour-toggle]')!;
    expect(toggle.getAttribute('aria-label')).toBe('Pause the tour');
    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-label')).toBe('Play the tour');
    const at = THEME_ORDER.indexOf(theme() as (typeof THEME_ORDER)[number]);
    toggle.click();
    fixture.detectChanges();
    tick(TOUR_STEP_MS);
    expect(theme()).toBe(THEME_ORDER[(at + 1) % THEME_ORDER.length]);
  });

  it('Open in playground carries the shown look', async () => {
    const { el, fixture, look } = await render();
    el.querySelector<HTMLInputElement>('input[value=slate]')!.click();
    await fixture.whenStable();
    const link = el.querySelector<HTMLAnchorElement>('a[data-testid=hero-open]')!;
    expect(link.textContent!.trim()).toBe('Open in playground');
    expect(link.getAttribute('href')).toBe(`/playground?preset=${look.code()}`);
  });

  it('the picked theme has the border beam, the others none', async () => {
    const { el } = await render();
    const beams = [...el.querySelectorAll('iv-border-beam')];
    expect(beams.length).toBe(1);
    expect(beams[0].closest('label')!.querySelector('input')!.checked).toBe(true);
  });

  it('leaving the page clears the tour', async () => {
    const { fixture, look } = await render();
    fakeTimeouts();
    intersect!(true);
    const pick = vi.spyOn(look, 'pickTheme');
    fixture.destroy();
    vi.advanceTimersByTime(10_000);
    expect(pick).not.toHaveBeenCalled();
  });

  it('renders without IntersectionObserver, and no tour starts', async () => {
    const { el, theme, tick } = await render({ observer: false });
    fakeTimeouts();
    expect(el.querySelectorAll('input[type=radio]').length).toBe(8);
    tick(10_000);
    expect(theme()).toBe('nacre');
  });

  it('has no axe violations', async () => {
    const { el } = await render();
    await expect(el).toHaveNoViolations();
  });
});

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PlaygroundLook } from '../playground/playground-look';
import { HomeAgent } from './home-agent';
import { AGENT_RUNS } from './home-agent-runs';

let intersect: (() => void) | undefined;

async function render(o: { reduced?: boolean; observer?: boolean } = {}) {
  const win = document.defaultView!;
  Object.defineProperty(win, 'matchMedia', {
    configurable: true,
    value: (q: string) => ({ matches: !!o.reduced && q.includes('reduced-motion'), addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }),
  });
  intersect = undefined;
  Object.defineProperty(win, 'IntersectionObserver', {
    configurable: true,
    value: o.observer
      ? class {
          constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
            intersect = () => callback([{ isIntersecting: true }]);
          }
          observe(): void {}
          disconnect(): void {
            intersect = undefined;
          }
        }
      : undefined,
  });
  TestBed.configureTestingModule({ providers: [provideRouter([]), PlaygroundLook] });
  const fixture = TestBed.createComponent(HomeAgent);
  fixture.componentRef.setInput('look', TestBed.inject(PlaygroundLook));
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const tools = () => [...el.querySelectorAll<HTMLElement>('iv-tool')];
  const names = () => tools().map((t) => t.querySelector('[data-slot="tool-name"]')!.textContent!.trim());
  const press = (selector: string) => {
    el.querySelector<HTMLButtonElement>(selector)!.click();
    fixture.detectChanges();
  };
  const tick = (ms: number) => {
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
  };
  return { el, fixture, tools, names, press, tick };
}

const users = AGENT_RUNS[0];

// Call after render(): jsdom's requestAnimationFrame runs on setTimeout, so faking it first stops Angular's first render.
const fakeTimeouts = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

describe('HomeAgent', () => {
  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
  });

  it('shows the finished run first: the prompt, every call done, the last line and that it is a replay', async () => {
    const { el, tools, names } = await render();
    expect(el.textContent).toContain(users.prompt);
    expect(names()).toEqual(users.calls.map((c) => c.tool));
    expect(tools().map((t) => t.dataset['status'])).toEqual(['done', 'done', 'done']);
    expect(el.textContent).toContain(users.done);
    expect(el.textContent).toContain('A replay. The tools, commands and screen are real.');
    expect(el.querySelector('input[type="text"], textarea')).toBeNull();
    expect(el.querySelector('iframe')!.getAttribute('src')).toContain('preview/block/users-01');
  });

  it('plays once, when it comes into view; until then there is no frame', async () => {
    const { el, tools, tick } = await render({ observer: true });
    fakeTimeouts();
    expect(el.querySelector('iframe')).toBeNull();
    expect(el.querySelector('[data-testid="screen-placeholder"]')).not.toBeNull();
    intersect!();
    tick(0);
    expect(el.querySelector('iframe')).not.toBeNull();
    expect(tools().length).toBe(0);
    expect(el.textContent).not.toContain(users.done);
    tick(800);
    expect(tools().map((t) => t.dataset['status'])).toEqual(['running']);
    tick(800);
    expect(tools().map((t) => t.dataset['status'])).toEqual(['done', 'running']);
    tick(5000);
    expect(tools().map((t) => t.dataset['status'])).toEqual(['done', 'done', 'done']);
    expect(el.textContent).toContain(users.done);
    expect(intersect).toBeUndefined();
  });

  it('another request during a run stops the old one; Replay plays the current one again', async () => {
    const { el, tools, names, press, tick } = await render();
    fakeTimeouts();
    press('[data-testid="replay"]');
    expect(tools().length).toBe(0);
    tick(800);
    press('[data-testid="run-dashboard"]');
    expect(tools().length).toBe(0);
    expect(el.querySelector('[data-testid="run-dashboard"]')!.getAttribute('aria-pressed')).toBe('true');
    tick(800);
    expect(names()).toEqual(['list_components']);
    expect(el.textContent).toContain(AGENT_RUNS[1].prompt);
    expect(el.textContent).not.toContain('users-01');
    tick(10_000);
    expect(tools().length).toBe(3);
    expect(el.textContent).toContain(AGENT_RUNS[1].done);
    expect(el.querySelector('iframe')!.getAttribute('src')).toContain('preview/block/dashboard-01');
    expect(vi.getTimerCount()).toBe(0);
    press('[data-testid="replay"]');
    expect(tools().length).toBe(0);
  });

  it('with reduced motion every run shows finished at once, and there is nothing to replay', async () => {
    const { el, tools, press } = await render({ reduced: true, observer: true });
    expect(el.querySelector('[data-testid="replay"]')).toBeNull();
    intersect?.();
    press('[data-testid="run-login"]');
    expect(tools().map((t) => t.dataset['status'])).toEqual(['done', 'done', 'done']);
    expect(el.textContent).toContain(AGENT_RUNS[2].done);
  });

  it('the screen has Preview and Code, and one theme dropdown that changes the shared look', async () => {
    const { el, fixture } = await render();
    expect([...el.querySelectorAll('[role="tab"]')].map((t) => t.textContent!.trim())).toEqual(['Preview', 'Code']);
    expect(el.querySelector('input[type="radio"]')).toBeNull();
    el.querySelector<HTMLButtonElement>('[data-testid="theme-select"] button')!.click();
    await fixture.whenStable();
    [...document.querySelectorAll<HTMLElement>('[role="option"]')].find((o) => o.textContent!.includes('Mono'))!.click();
    await fixture.whenStable();
    expect(TestBed.inject(PlaygroundLook).themeName()).toBe('mono');
  });

  it('phones get the run only: the screen shows from 640px, where the block has room', async () => {
    const { el } = await render();
    expect(el.querySelector('iv-tabs')!.classList).toContain('max-sm:hidden');
  });

  it('has no axe violations', async () => {
    const { el } = await render();
    await expect(el).toHaveNoViolations();
  }, 30_000);
});

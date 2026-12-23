import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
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
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(HomeAgent);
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
  });

  it('plays once, when it comes into view', async () => {
    const { el, tools, tick } = await render({ observer: true });
    fakeTimeouts();
    intersect!();
    tick(0);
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
    const { el, fixture, tools, names, press, tick } = await render();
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
    // The page shows this run's screen in the hero.
    expect(fixture.componentInstance.run().block).toBe('dashboard-01');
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

  it('on phones the requests and tool rows are 44px targets', async () => {
    const { el } = await render();
    const run = el.querySelector('section[aria-labelledby="agent-title"]')!.classList;
    expect(run).toContain('max-md:[&_[data-slot=suggestion]]:min-h-11');
    expect(run).toContain('max-md:[&_[data-slot=tool]_button]:min-h-11');
  });

  it('has no axe violations', async () => {
    const { el } = await render();
    await expect(el).toHaveNoViolations();
  }, 30_000);
});

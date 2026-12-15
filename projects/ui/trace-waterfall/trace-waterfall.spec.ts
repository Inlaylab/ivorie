import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { IvSpan, IvTraceWaterfall } from './trace-waterfall';

const SPANS: IvSpan[] = [
  { id: 'run', name: 'answer', start: 1000, duration: 4000, kind: 'agent' },
  { id: 'llm', name: 'plan', start: 2000, duration: 1000, parentId: 'run', tokens: 1200, cost: 0.0123 },
  { id: 'tool', name: 'search', start: 1500, duration: 340, parentId: 'run', status: 'error' },
  { id: 'fetch', name: 'fetch', start: 1600, duration: 100, parentId: 'tool', tokens: 300, cost: 0.002 },
];

@Component({
  imports: [IvTraceWaterfall],
  template: `<iv-trace-waterfall [spans]="spans()" [(selected)]="selected" />`,
})
class Host {
  readonly spans = signal(SPANS);
  readonly selected = signal<string | null>(null);
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const rows = () => [...el.querySelectorAll<HTMLElement>('[data-slot="trace-waterfall-row"]')];
  const names = () => rows().map((r) => r.dataset['id']);
  const key = async (row: HTMLElement, k: string) => {
    row.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
    await fixture.whenStable();
  };
  return { fixture, el, rows, names, key };
}

describe('IvTraceWaterfall', () => {
  it('orders spans as a tree by start time and places the bars on one axis', async () => {
    const { el, rows, names } = await setup();
    expect(names()).toEqual(['run', 'tool', 'fetch', 'llm']);
    expect(rows().map((r) => r.getAttribute('aria-level'))).toEqual(['1', '2', '3', '2']);
    expect(rows()[0].getAttribute('aria-expanded')).toBe('true');
    expect(rows()[2].hasAttribute('aria-expanded')).toBe(false);
    const bar = rows()[3].querySelector<HTMLElement>('[data-slot="trace-waterfall-bar"]')!;
    expect(bar.style.marginInlineStart).toBe('25%');
    expect(bar.style.width).toBe('25%');
    expect(rows()[1].textContent).toContain('340 ms');
    expect(rows()[1].textContent).toContain('Failed');
    const total = el.querySelector('[data-slot="trace-waterfall-total"]')!.textContent!;
    expect(total).toContain('4 s');
    expect(total).toContain('1,500');
    expect(total).toContain('$0.0143');
    await expect(el).toHaveNoViolations();
  });

  it('follows the treegrid keys', async () => {
    const { fixture, rows, names, key } = await setup();
    expect(rows().map((r) => r.tabIndex)).toEqual([0, -1, -1, -1]);
    rows()[0].focus();
    await key(rows()[0], 'ArrowDown');
    expect(document.activeElement).toBe(rows()[1]);
    expect(rows()[1].tabIndex).toBe(0);
    await key(rows()[1], 'ArrowLeft');
    expect(names()).toEqual(['run', 'tool', 'llm']);
    expect(rows()[1].getAttribute('aria-expanded')).toBe('false');
    await key(rows()[1], 'ArrowRight');
    expect(names()).toContain('fetch');
    await key(rows()[1], 'ArrowRight');
    expect(document.activeElement).toBe(rows()[2]);
    await key(rows()[2], 'ArrowLeft');
    expect(document.activeElement).toBe(rows()[1]);
    await key(rows()[1], 'End');
    expect(document.activeElement).toBe(rows()[3]);
    await key(rows()[3], 'Enter');
    expect(fixture.componentInstance.selected()).toBe('llm');
    expect(rows()[3].getAttribute('aria-selected')).toBe('true');
    await key(rows()[3], 'Home');
    expect(document.activeElement).toBe(rows()[0]);
  });

  it('selects on click and toggles from the chevron without selecting', async () => {
    const { fixture, rows, names } = await setup();
    rows()[0].querySelector<HTMLElement>('[data-slot="trace-waterfall-toggle"]')!.click();
    await fixture.whenStable();
    expect(names()).toEqual(['run']);
    expect(fixture.componentInstance.selected()).toBeNull();
    rows()[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toBe('run');
  });

  it('keeps spans with an unknown parent or a parent loop', async () => {
    const { fixture, names } = await setup();
    fixture.componentInstance.spans.set([
      { id: 'a', name: 'a', start: 0, duration: 0, parentId: 'gone' },
      { id: 'b', name: 'b', start: 0, duration: 0, parentId: 'c' },
      { id: 'c', name: 'c', start: 0, duration: 0, parentId: 'b' },
    ]);
    await fixture.whenStable();
    expect(names()).toEqual(['a', 'b', 'c']);
  });
});

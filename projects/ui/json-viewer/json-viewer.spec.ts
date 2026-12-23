import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { IvJsonViewer } from './json-viewer';

@Component({
  imports: [IvJsonViewer],
  template: `<iv-json-viewer [value]="value()" [expandDepth]="depth()" [maxLength]="10" />`,
})
class Host {
  readonly value = signal<unknown>({ id: 7, tags: ['a', null], note: 'abcdefghijklmnop', html: '<img>' });
  readonly depth = signal(1);
}

describe('IvJsonViewer', () => {
  const written: string[] = [];
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: async (t: string) => void written.push(t) },
  });

  async function setup(value?: unknown) {
    written.length = 0;
    const fixture = TestBed.createComponent(Host);
    if (value !== undefined) fixture.componentInstance.value.set(value);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const rows = () => [...el.querySelectorAll<HTMLElement>('[role="treeitem"]')];
    const texts = () => rows().map((r) => r.textContent!.replace(/\s+/g, ' ').trim());
    const key = async (row: HTMLElement, k: string, init: KeyboardEventInit = {}) => {
      row.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
      await Promise.resolve();
      await fixture.whenStable();
    };
    return { fixture, el, rows, texts, key };
  }

  it('opens to the expand depth and shows markup as text', async () => {
    const { el, rows, texts } = await setup();
    expect(rows().map((r) => r.getAttribute('aria-level'))).toEqual(['1', '2', '2', '2', '2']);
    expect(texts()[1]).toBe('id: 7');
    expect(texts()[2]).toBe('tags: [ 2 items ]');
    expect(rows()[2].getAttribute('aria-expanded')).toBe('false');
    expect(rows()[1].hasAttribute('aria-expanded')).toBe(false);
    expect(texts()[4]).toBe('html: "<img>"');
    expect(el.querySelector('img')).toBeNull();
    await expect(el).toHaveNoViolations();
  });

  it('moves and opens with the tree keys', async () => {
    const { rows, texts, key } = await setup();
    rows()[0].focus();
    await key(rows()[0], 'ArrowDown');
    await key(rows()[1], 'ArrowDown');
    expect(document.activeElement).toBe(rows()[2]);
    await key(rows()[2], 'ArrowRight');
    expect(texts()).toContain('0: "a"');
    await key(rows()[2], 'ArrowRight');
    expect(document.activeElement).toBe(rows()[3]);
    await key(rows()[3], 'ArrowLeft');
    expect(document.activeElement).toBe(rows()[2]);
    await key(rows()[2], 'Enter');
    expect(texts()).not.toContain('0: "a"');
  });

  it('shortens a long string until asked for all of it', async () => {
    const { rows, texts, key } = await setup();
    expect(texts()[3]).toBe('note: "abcdefghij…" Show all');
    await key(rows()[3], 'Enter');
    expect(texts()[3]).toBe('note: "abcdefghijklmnop" Show less');
  });

  it('copies the whole value, a node and a focused node', async () => {
    const { el, rows, key } = await setup();
    el.querySelector<HTMLButtonElement>('button')!.click();
    expect(JSON.parse(written[0])).toMatchObject({ id: 7, tags: ['a', null] });
    rows()[2].querySelector<HTMLElement>('[data-slot="json-viewer-copy"]')!.click();
    expect(written[1]).toBe('[\n  "a",\n  null\n]');
    expect(rows()[2].getAttribute('aria-expanded')).toBe('false');
    await key(rows()[3], 'c', { ctrlKey: true });
    expect(written[2]).toBe('abcdefghijklmnop');
    expect(el.querySelector('[role="status"]')!.textContent).toContain('Copied');
  });

  it('survives cycles, repeated objects and values JSON has no word for', async () => {
    const shared = { n: 1 };
    const loop: Record<string, unknown> = { a: shared, b: shared, big: 10n, none: undefined, at: new Date(0) };
    loop['self'] = loop;
    const { fixture, el, texts } = await setup(loop);
    fixture.componentInstance.depth.set(50);
    await fixture.whenStable();
    expect(texts()).toContain('self: [Circular]');
    expect(texts().filter((t) => t === 'n: 1')).toHaveLength(2);
    expect(texts()).toContain('big: 10');
    expect(texts()).toContain('none: undefined');
    expect(texts()).toContain('at: "1970-01-01…" Show all');
    el.querySelector<HTMLButtonElement>('button')!.click();
    expect(JSON.parse(written[0])).toMatchObject({ a: { n: 1 }, b: { n: 1 }, big: '10', self: '[Circular]' });
  });
});

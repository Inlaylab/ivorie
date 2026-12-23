import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { IvActionBar } from './action-bar';

@Component({
  imports: [IvActionBar],
  template: `
    <iv-action-bar [count]="count()" (cleared)="count.set(0)">
      <button type="button">Archive</button>
    </iv-action-bar>
  `,
})
class Host {
  readonly count = signal(0);
}

describe('IvActionBar', () => {
  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('iv-action-bar') as HTMLElement;
    const bar = () => el.querySelector<HTMLElement>('[data-slot="action-bar-bar"]');
    return { fixture, el, bar };
  }

  it('appears with the selection, announces the count and can clear it', async () => {
    const { fixture, el, bar } = await render();
    expect(bar()).toBeNull();
    // The live region is there before anything is selected, so the first count is read.
    expect(el.querySelector('[aria-live="polite"]')).not.toBeNull();
    fixture.componentInstance.count.set(3);
    await fixture.whenStable();
    expect(bar()!.getAttribute('role')).toBe('group');
    expect(bar()!.textContent).toContain('3 selected');
    expect(el.querySelector('[aria-live="polite"]')!.textContent!.trim()).toBe('3 selected');
    await expect(fixture.nativeElement).toHaveNoViolations();

    el.querySelector<HTMLButtonElement>('button[aria-label="Clear selection"]')!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.count()).toBe(0);
    expect(bar()).toBeNull();
  });

  it('Escape inside the bar clears', async () => {
    const { fixture, bar } = await render();
    fixture.componentInstance.count.set(1);
    await fixture.whenStable();
    bar()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.count()).toBe(0);
  });
});

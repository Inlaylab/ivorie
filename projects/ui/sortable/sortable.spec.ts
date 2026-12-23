import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it, vi } from 'vitest';

import { IvSortable, type IvSortableMove, type IvSortableOrientation } from './sortable';

@Component({
  imports: [IvSortable],
  template: `
    <iv-sortable
      aria-label="Tasks"
      [orientation]="orientation()"
      [(items)]="items"
      [itemKey]="key"
      [itemLabel]="key"
      (sorted)="moves.push($event)"
    >
      <ng-template let-item let-i="index">{{ i }}:{{ item }}</ng-template>
    </iv-sortable>
  `,
})
class Host {
  readonly orientation = signal<IvSortableOrientation>('vertical');
  readonly items = signal(['Alpha', 'Beta', 'Gamma', 'Delta']);
  readonly key = (item: string) => item;
  readonly moves: IvSortableMove<string>[] = [];
}

describe('IvSortable', () => {
  async function render() {
    const announce = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce').mockResolvedValue();
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const host = fixture.componentInstance;
    const handle = (name: string) => el.querySelector<HTMLButtonElement>(`button[aria-label="Move ${name}"]`)!;
    const said = () => announce.mock.lastCall![0] as string;
    const press = async (name: string, key: string) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      handle(name).dispatchEvent(event);
      await fixture.whenStable();
      return event;
    };
    /** What Space and Enter do on a button: a click with no mouse detail. */
    const activate = async (name: string) => {
      handle(name).focus();
      handle(name).click();
      await fixture.whenStable();
    };
    return { fixture, el, host, handle, press, activate, said };
  }

  it('renders a named list with a handle per item', async () => {
    const { el, handle } = await render();
    expect(el.querySelector('[role="list"]')!.getAttribute('aria-label')).toBe('Tasks');
    expect(el.querySelectorAll('[role="listitem"]')).toHaveLength(4);
    expect(el.querySelectorAll('[role="listitem"]')[1].textContent).toContain('1:Beta');
    expect(handle('Beta').getAttribute('aria-describedby')).toBeTruthy();
    await expect(el).toHaveNoViolations();
  });

  it('picks up, moves and drops with the keyboard, keeping focus on the item', async () => {
    const { el, host, handle, press, activate, said } = await render();
    await activate('Beta');
    expect(handle('Beta').getAttribute('aria-pressed')).toBe('true');
    expect(said()).toContain('Picked up Beta. Position 2 of 4');

    const event = await press('Beta', 'ArrowDown');
    expect(event.defaultPrevented).toBe(true);
    expect(host.items()).toEqual(['Alpha', 'Gamma', 'Beta', 'Delta']);
    expect(said()).toBe('Beta moved to position 3 of 4.');
    expect(el.ownerDocument.activeElement).toBe(handle('Beta'));
    await press('Beta', 'ArrowDown');
    await press('Beta', 'ArrowDown'); // already last
    expect(host.items()).toEqual(['Alpha', 'Gamma', 'Delta', 'Beta']);
    expect(host.moves).toEqual([]);
    await expect(el).toHaveNoViolations();

    await activate('Beta');
    expect(handle('Beta').getAttribute('aria-pressed')).toBe('false');
    expect(said()).toBe('Dropped Beta at position 4 of 4.');
    expect(host.moves).toEqual([{ item: 'Beta', from: 1, to: 3 }]);
  });

  it('Escape puts the item back', async () => {
    const { host, press, activate, said } = await render();
    await activate('Alpha');
    await press('Alpha', 'ArrowDown');
    const event = await press('Alpha', 'Escape');
    expect(event.defaultPrevented).toBe(true);
    expect(host.items()).toEqual(['Alpha', 'Beta', 'Gamma', 'Delta']);
    expect(said()).toBe('Move cancelled. Alpha is back at position 1 of 4.');
    expect(host.moves).toEqual([]);
  });

  it('drops when focus leaves, and ignores arrows when nothing is picked up', async () => {
    const { fixture, host, handle, press, activate } = await render();
    const idle = await press('Alpha', 'ArrowDown');
    expect(idle.defaultPrevented).toBe(false);
    await activate('Alpha');
    await press('Alpha', 'ArrowDown');
    handle('Alpha').blur();
    await fixture.whenStable();
    expect(handle('Alpha').getAttribute('aria-pressed')).toBe('false');
    expect(host.moves).toEqual([{ item: 'Alpha', from: 0, to: 1 }]);
  });

  it('a mouse click on the handle does not pick up', async () => {
    const { fixture, handle } = await render();
    handle('Alpha').dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }));
    await fixture.whenStable();
    expect(handle('Alpha').getAttribute('aria-pressed')).toBe('false');
  });

  it('uses left and right when horizontal', async () => {
    const { fixture, host, press, activate } = await render();
    host.orientation.set('horizontal');
    await fixture.whenStable();
    await activate('Alpha');
    await press('Alpha', 'ArrowDown');
    expect(host.items()[0]).toBe('Alpha');
    await press('Alpha', 'ArrowRight');
    expect(host.items()[1]).toBe('Alpha');
  });

  it('moves by a whole row up and down in a grid', async () => {
    const { fixture, el, host, press, activate } = await render();
    host.orientation.set('grid');
    await fixture.whenStable();
    // jsdom has no layout: two items per row.
    el.querySelectorAll('[role="listitem"]').forEach((item, i) =>
      Object.defineProperty(item, 'offsetTop', { configurable: true, get: () => (i < 2 ? 0 : 100) }),
    );
    await activate('Alpha');
    await press('Alpha', 'ArrowDown');
    expect(host.items()).toEqual(['Beta', 'Gamma', 'Alpha', 'Delta']);
  });

  it('reorders on a pointer drop', async () => {
    const { fixture, host } = await render();
    const list = fixture.debugElement.query(By.css('[role="list"]'));
    list.triggerEventHandler('cdkDropListDropped', { previousIndex: 0, currentIndex: 2 });
    await fixture.whenStable();
    expect(host.items()).toEqual(['Beta', 'Gamma', 'Alpha', 'Delta']);
    expect(host.moves).toEqual([{ item: 'Alpha', from: 0, to: 2 }]);
  });
});

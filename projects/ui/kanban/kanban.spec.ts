import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it, vi } from 'vitest';

import { IvKanban, type IvKanbanColumn, type IvKanbanMove } from './kanban';

@Component({
  imports: [IvKanban],
  template: `
    <iv-kanban aria-label="Sprint" [(columns)]="columns" [itemKey]="key" [itemLabel]="key" (moved)="moves.push($event)">
      <ng-template let-card let-column="column">{{ card }} in {{ column.title }}</ng-template>
    </iv-kanban>
  `,
})
class Host {
  readonly columns = signal<IvKanbanColumn<string>[]>([
    { id: 'todo', title: 'To do', items: ['Alpha', 'Beta'] },
    { id: 'doing', title: 'Doing', items: ['Gamma'] },
    { id: 'done', title: 'Done', items: [] },
  ]);
  readonly key = (item: string) => item;
  readonly moves: IvKanbanMove<string>[] = [];
}

describe('IvKanban', () => {
  async function render() {
    const announce = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce').mockResolvedValue();
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const host = fixture.componentInstance;
    const handle = (name: string) => el.querySelector<HTMLButtonElement>(`button[aria-label="Move ${name}"]`)!;
    const said = () => announce.mock.lastCall![0] as string;
    const items = () => host.columns().map((c) => c.items);
    const press = async (name: string, key: string) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      handle(name).dispatchEvent(event);
      await fixture.whenStable();
      return event;
    };
    const activate = async (name: string) => {
      handle(name).focus();
      handle(name).click();
      await fixture.whenStable();
    };
    return { fixture, el, host, handle, press, activate, said, items };
  }

  it('renders titled columns with counts and cards', async () => {
    const { el } = await render();
    const columns = el.querySelectorAll<HTMLElement>('[data-slot="kanban-column"]');
    expect(columns).toHaveLength(3);
    expect(columns[0].querySelector('h3')!.textContent).toContain('To do');
    expect(columns[0].querySelector('[data-slot="kanban-count"]')!.textContent).toContain('2');
    expect(columns[0].querySelectorAll('[role="listitem"]')).toHaveLength(2);
    expect(columns[0].textContent).toContain('Alpha in To do');
    expect(el.querySelector('[data-slot="kanban-board"]')!.className).toContain('overflow-x-auto');
    // Positioned, so the hidden counts of columns past the edge scroll with the board and not the page.
    expect(el.querySelector('[data-slot="kanban-board"]')!.classList).toContain('relative');
    await expect(el).toHaveNoViolations();
  });

  it('moves a card within and between columns by keyboard, then reports one move', async () => {
    const { el, host, handle, press, activate, said, items } = await render();
    await activate('Alpha');
    expect(said()).toContain('Picked up Alpha. To do, position 1 of 2');
    await press('Alpha', 'ArrowDown');
    expect(items()[0]).toEqual(['Beta', 'Alpha']);
    expect(said()).toBe('Alpha moved to To do, position 2 of 2.');
    await press('Alpha', 'ArrowRight');
    expect(items()).toEqual([['Beta'], ['Gamma', 'Alpha'], []]);
    expect(said()).toBe('Alpha moved to Doing, position 2 of 2.');
    expect(el.ownerDocument.activeElement).toBe(handle('Alpha'));
    await press('Alpha', 'ArrowRight');
    expect(items()).toEqual([['Beta'], ['Gamma'], ['Alpha']]);
    await press('Alpha', 'ArrowRight'); // last column
    expect(items()[2]).toEqual(['Alpha']);
    expect(host.moves).toEqual([]);
    await expect(el).toHaveNoViolations();

    await activate('Alpha');
    expect(said()).toBe('Dropped Alpha in Done, position 1 of 1.');
    expect(host.moves).toEqual([{ item: 'Alpha', fromColumn: 'todo', toColumn: 'done', fromIndex: 0, toIndex: 0 }]);
  });

  it('Escape puts the card back where it started', async () => {
    const { el, host, handle, press, activate, said, items } = await render();
    await activate('Beta');
    await press('Beta', 'ArrowRight');
    const event = await press('Beta', 'Escape');
    expect(event.defaultPrevented).toBe(true);
    expect(items()).toEqual([['Alpha', 'Beta'], ['Gamma'], []]);
    expect(said()).toBe('Move cancelled. Beta is back in To do, position 2 of 2.');
    expect(el.ownerDocument.activeElement).toBe(handle('Beta'));
    expect(handle('Beta').getAttribute('aria-pressed')).toBe('false');
    expect(host.moves).toEqual([]);
  });

  it('applies pointer drops between and within columns', async () => {
    const { fixture, host, items } = await render();
    const list = fixture.debugElement.query(By.css('[role="list"]'));
    const drop = async (from: string, previousIndex: number, to: string, currentIndex: number) => {
      list.triggerEventHandler('cdkDropListDropped', {
        previousContainer: { data: from },
        container: { data: to },
        previousIndex,
        currentIndex,
      });
      await fixture.whenStable();
    };
    await drop('todo', 1, 'done', 0);
    expect(items()).toEqual([['Alpha'], ['Gamma'], ['Beta']]);
    await drop('todo', 0, 'todo', 0); // nothing changed, nothing reported
    expect(host.moves).toEqual([{ item: 'Beta', fromColumn: 'todo', toColumn: 'done', fromIndex: 1, toIndex: 0 }]);
  });
});

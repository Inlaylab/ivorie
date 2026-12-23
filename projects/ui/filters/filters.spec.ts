import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form } from '@angular/forms/signals';
import { describe, expect, it } from 'vitest';

import { IvFilterRule } from './apply';
import { IvFilterField, IvFilterView, IvFilters } from './filters';

const fields: IvFilterField[] = [
  { id: 'title', label: 'Title', type: 'text' },
  { id: 'points', label: 'Points', type: 'number' },
  { id: 'status', label: 'Status', type: 'select', options: [{ value: 'open', label: 'Open' }, { value: 'done', label: 'Done' }] },
];

@Component({
  imports: [IvFilters],
  template: `<iv-filters [fields]="fields" [(value)]="rules" [views]="views()" (saveView)="saved.push($event)" />`,
})
class Host {
  readonly fields = fields;
  readonly rules = signal<IvFilterRule[]>([{ field: 'title', operator: 'contains', value: 'login' }]);
  readonly views = signal<IvFilterView[]>([{ name: 'Done work', rules: [{ field: 'status', operator: 'is', value: ['done'] }] }]);
  readonly saved: IvFilterView[] = [];
}

@Component({
  imports: [IvFilters, FormField],
  template: `<iv-filters [fields]="fields" [formField]="f.rules" />`,
})
class FormHost {
  readonly fields = fields;
  readonly model = signal({ rules: [{ field: 'points', operator: 'gt', value: 5 }] as IvFilterRule[] });
  readonly f = form(this.model);
}

const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, ' ').trim();
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const button = (name: string) => all('button, [role^="menuitem"]').find((b) => text(b) === name)!;

describe('IvFilters', () => {
  async function render() {
    document.body.innerHTML = '';
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('iv-filters') as HTMLElement;
    const chips = () => [...el.querySelectorAll('[data-slot="filters-chip"]')];
    const stable = () => fixture.whenStable();
    const click = async (target: HTMLElement) => {
      target.click();
      await stable();
    };
    return { fixture, host: fixture.componentInstance, el, chips, stable, click };
  }

  it('shows one chip per rule as "Field operator value" and removes it', async () => {
    const { host, el, chips, click } = await render();
    expect(text(chips()[0].querySelector('[data-slot="popover-trigger"]'))).toBe('Title contains login');
    await expect(el).toHaveNoViolations();
    await click(el.querySelector<HTMLElement>('button[aria-label="Remove filter Title contains login"]')!);
    expect(host.rules()).toEqual([]);
    expect(chips().length).toBe(0);
    expect(document.activeElement).toBe(button('Add filter'));
  });

  it('adds a filter from the menu, opens its editor and edits operator and value', async () => {
    const { host, chips, stable, click } = await render();
    await click(button('Add filter'));
    await click(button('Points'));
    expect(host.rules()[1]).toEqual({ field: 'points', operator: 'is', value: null });
    expect(chips().length).toBe(2);
    const dialog = document.querySelector<HTMLElement>('[data-slot="popover-content"]')!;
    const select = dialog.querySelector('select')!;
    select.value = 'gt';
    select.dispatchEvent(new Event('change'));
    await stable();
    const input = dialog.querySelector('input')!;
    expect(input.type).toBe('number');
    input.value = '5';
    input.dispatchEvent(new Event('input'));
    await stable();
    expect(host.rules()[1]).toEqual({ field: 'points', operator: 'gt', value: 5 });
    await expect(dialog).toHaveNoViolations();
    // Half-typed text such as "5." reads as empty: it must not clear the rule or the field.
    Object.defineProperty(input, 'validity', { value: { badInput: true } });
    input.value = '';
    input.dispatchEvent(new Event('input'));
    await stable();
    expect(host.rules()[1].value).toBe(5);
  });

  it('picks several select values with checkboxes', async () => {
    const { host, chips, click } = await render();
    await click(button('Add filter'));
    await click(button('Status'));
    const boxes = all('[data-slot="popover-content"] [role="checkbox"]');
    await click(boxes[0]);
    await click(boxes[1]);
    expect(host.rules()[1].value).toEqual(['open', 'done']);
    expect(text(chips()[1].querySelector('[data-slot="popover-trigger"]'))).toBe('Status is Open, Done');
  });

  it('clears all, applies a saved view and saves the current rules by name', async () => {
    const { host, stable, click } = await render();
    await click(button('Clear'));
    expect(host.rules()).toEqual([]);
    expect(button('Save view')).toBeUndefined();

    await click(button('Views'));
    await click(button('Done work'));
    expect(host.rules()).toEqual(host.views()[0].rules);

    await click(button('Save view'));
    const input = document.querySelector<HTMLInputElement>('[data-slot="popover-content"] input')!;
    input.value = '  Shipped  ';
    input.form!.requestSubmit();
    await stable();
    expect(host.saved).toEqual([{ name: 'Shipped', rules: host.rules() }]);
    expect(document.querySelector('[data-slot="popover-content"]:not(.iv-leave)')).toBeNull();
  });

  it('works as a signal forms control', async () => {
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(text(el.querySelector('[data-slot="popover-trigger"]'))).toBe('Points greater than 5');
    el.querySelector<HTMLElement>('button[aria-label^="Remove filter"]')!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.model().rules).toEqual([]);
  });
});

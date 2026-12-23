import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { IvEventCalendar, IvEventCalendarEvent, IvEventCalendarView } from './event-calendar';

const at = (day: number, hour = 0, minute = 0) => new Date(2026, 11, day, hour, minute);

const events: IvEventCalendarEvent[] = [
  { id: 'a', title: 'Standup', start: at(15, 9), end: at(15, 10) },
  { id: 'b', title: 'Design review', start: at(15, 9, 30), end: at(15, 11) },
  { id: 'c', title: 'Lunch', start: at(15, 12) },
  { id: 'd', title: 'Offsite', start: at(15), end: at(16), allDay: true },
  { id: 'e', title: 'Retro', start: at(15, 16), end: at(15, 17) },
  { id: 'f', title: 'Night deploy', start: at(17, 23), end: at(18, 0) },
];

@Component({
  imports: [IvEventCalendar],
  template: `
    <iv-event-calendar
      [events]="events"
      [(view)]="view"
      [(date)]="date"
      [weekStartsOn]="1"
      locale="en-US"
      (eventSelect)="picked.push($event.id)"
      (daySelect)="days.push($event.getDate())"
    />
  `,
})
class Host {
  readonly events = events;
  readonly view = signal<IvEventCalendarView>('month');
  readonly date = signal(at(15));
  readonly picked: string[] = [];
  readonly days: number[] = [];
}

const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, ' ').trim();

describe('IvEventCalendar', () => {
  async function render(view: IvEventCalendarView = 'month') {
    document.body.innerHTML = '';
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.view.set(view);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('iv-event-calendar') as HTMLElement;
    const q = (s: string) => el.querySelector<HTMLElement>(s)!;
    const all = (s: string) => [...el.querySelectorAll<HTMLElement>(s)];
    const day = (iso: string) => q(`button[data-day="${iso}"]`);
    const click = async (target: HTMLElement) => {
      target.click();
      await fixture.whenStable();
    };
    const key = async (name: string) => {
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
      await fixture.whenStable();
    };
    const title = () => text(q('[data-slot="event-calendar-title"]'));
    return { fixture, host: fixture.componentInstance, el, q, all, day, click, key, title };
  }

  it('shows a month grid with 3 events a day and "+N more"', async () => {
    const { host, el, all, day, title, click } = await render();
    expect(title()).toBe('December 2026');
    expect(text(all('th')[0])).toBe('Mon');
    const cell = day('2026-12-15').closest('td')!;
    // All-day first, then by time.
    expect([...cell.querySelectorAll('[data-event]')].map((b) => b.getAttribute('data-event'))).toEqual(['d', 'a', 'b']);
    expect(text(cell.querySelector('[data-slot="event-calendar-more"]'))).toBe('+2 more');
    expect(day('2026-12-15').getAttribute('aria-label')).toBe('Tuesday, December 15, 2026, 5 events');
    // A timed event that ends at midnight stays on its day.
    expect(day('2026-12-18').closest('td')!.querySelector('[data-event]')).toBeNull();
    await expect(el).toHaveNoViolations();

    await click(cell.querySelector<HTMLElement>('[data-event="a"]')!);
    expect(host.picked).toEqual(['a']);
    await click(day('2026-12-16'));
    expect(host.days).toEqual([16]);
    expect(host.date().getDate()).toBe(16);

    await click(day('2026-12-15').closest('td')!.querySelector<HTMLElement>('[data-slot="event-calendar-more"]')!);
    expect(host.view()).toBe('day');
    expect(host.date().getDate()).toBe(15);
  });

  it('lists the chosen day below the grid for narrow screens', async () => {
    const { host, all, click } = await render();
    const agenda = () => all('[data-slot="event-calendar-agenda"] [data-event]').map((b) => b.dataset['event']);
    expect(agenda()).toEqual(['d', 'a', 'b', 'c', 'e']);
    await click(all('[data-slot="event-calendar-agenda"] [data-event]')[1]);
    expect(host.picked).toEqual(['a']);
  });

  it('moves between days with the keyboard, one tab stop, across months', async () => {
    const { host, all, day, key, title } = await render();
    expect(all('button[data-day][tabindex="0"]').map((b) => b.dataset['day'])).toEqual(['2026-12-15']);
    day('2026-12-15').focus();
    await key('ArrowRight');
    expect(document.activeElement).toBe(day('2026-12-16'));
    await key('ArrowDown');
    expect(document.activeElement).toBe(day('2026-12-23'));
    await key('ArrowUp');
    await key('ArrowLeft');
    await key('Home');
    expect(document.activeElement).toBe(day('2026-12-14'));
    await key('End');
    expect(document.activeElement).toBe(day('2026-12-20'));
    await key('PageDown');
    expect(title()).toBe('January 2027');
    expect(document.activeElement).toBe(day('2027-01-20'));
    expect(host.date().getFullYear()).toBe(2027);
  });

  it('steps with previous, next, today and switches view from the header', async () => {
    const { host, q, click, title } = await render();
    await click(q('button[aria-label="Next month"]'));
    expect(title()).toBe('January 2027');
    await click(q('button[aria-label="Previous month"]'));
    await click(q('[data-view="week"]'));
    expect(host.view()).toBe('week');
    expect(q('[data-view="week"]').getAttribute('aria-pressed')).toBe('true');
    expect(title()).toMatch(/Dec 14\s*–\s*20, 2026/);
    await click(q('button[aria-label="Next week"]'));
    expect(host.date().getDate()).toBe(22);
    await click(q('[data-view="day"]'));
    expect(title()).toBe('Tuesday, December 22, 2026');
    await click(q('button[aria-label="Next day"]'));
    expect(host.date().getDate()).toBe(23);
    await click(q('[data-slot="event-calendar-today"]'));
    expect(host.date().toDateString()).toBe(new Date().toDateString());
  });

  it('places week events by time, side by side when they overlap, all-day on top', async () => {
    const { host, el, q, all, click } = await render('week');
    const block = (id: string) => q(`[data-slot="event-calendar-day-column"] [data-event="${id}"]`);
    const place = (id: string) =>
      (['top', 'height', 'left', 'width'] as const).map((p) => parseFloat(block(id).style[p]).toFixed(2));
    expect(all('[data-slot="event-calendar-day-column"]').length).toBe(7);
    expect(place('a')).toEqual(['37.50', '4.17', '0.00', '50.00']);
    expect(place('b')).toEqual(['39.58', '6.25', '50.00', '50.00']);
    expect(place('c')).toEqual(['50.00', '4.17', '0.00', '100.00']);
    expect(block('a').getAttribute('aria-label')).toMatch(/^Standup, 9:00/);
    // What you see is the start of the name: no word of it runs into the next.
    expect(block('a').textContent).toMatch(/^\s*Standup\s+9:00/);
    expect(block('d')).toBeNull();
    // The all-day event covers both days it names.
    expect(all('[data-slot="event-calendar-all-day"] [data-event="d"]').length).toBe(2);
    await expect(el).toHaveNoViolations();

    await click(block('b'));
    expect(host.picked).toEqual(['b']);
    await click(q('button[data-day="2026-12-17"]'));
    expect(host.days).toEqual([17]);
  });

  it('shows one column in day view', async () => {
    const { el, all } = await render('day');
    expect(all('[data-slot="event-calendar-day-column"]').length).toBe(1);
    await expect(el).toHaveNoViolations();
  });
});

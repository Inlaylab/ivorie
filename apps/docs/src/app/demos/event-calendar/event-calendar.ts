import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvEventCalendar, IvEventCalendarEvent, IvEventCalendarView } from '@inlaylab/ivorie/event-calendar';

// A fixed month, so the prerendered page and the browser agree.
const at = (day: number, hour = 0, minute = 0) => new Date(2026, 11, day, hour, minute);

@Component({
  selector: 'demo-event-calendar',
  imports: [IvEventCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="w-full">
      <iv-event-calendar
        [events]="events"
        [(view)]="view"
        [(date)]="date"
        [weekStartsOn]="1"
        (eventSelect)="picked.set($event.title)"
      />
      <p class="text-muted-foreground mt-2 text-sm" aria-live="polite">
        {{ picked() ? 'Chosen: ' + picked() : 'Choose an event.' }}
      </p>
    </div>
  `,
})
export default class EventCalendarDemo {
  protected readonly view = signal<IvEventCalendarView>('month');
  protected readonly date = signal(at(15));
  protected readonly picked = signal('');
  protected readonly events: IvEventCalendarEvent[] = [
    { id: '1', title: 'Billing run', start: at(1), allDay: true },
    { id: '2', title: 'Support handover', start: at(15, 9), end: at(15, 9, 30) },
    { id: '3', title: 'Pricing review', start: at(15, 9, 15), end: at(15, 11) },
    { id: '4', title: 'Call with Nordwind', start: at(15, 13), end: at(15, 14) },
    { id: '5', title: 'Release notes', start: at(15, 16) },
    { id: '6', title: 'Team offsite', start: at(17), end: at(18), allDay: true },
    { id: '7', title: 'Tax export', start: at(22, 10), end: at(22, 12) },
  ];
}

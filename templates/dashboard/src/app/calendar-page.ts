import { ChangeDetectionStrategy, Component, TemplateRef, inject, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_DIALOG_IMPORTS, IvDialog } from '@inlaylab/ivorie/dialog';
import { IvEventCalendar, IvEventCalendarEvent } from '@inlaylab/ivorie/event-calendar';
import { DashboardApi, TODAY } from './api';

/** Shows the events. To add and edit them, see the calendar-01 block. */
@Component({
  selector: 'app-calendar-page',
  imports: [DatePipe, IvButton, IV_DIALOG_IMPORTS, IvEventCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-4' },
  template: `
    <h1 class="cn-font-heading text-2xl font-semibold">Calendar</h1>
    <iv-event-calendar [events]="api.events()" [(date)]="date" (eventSelect)="open($event)" />

    <ng-template #details>
      @if (picked(); as event) {
        <iv-dialog-header>
          <iv-dialog-title>{{ event.title }}</iv-dialog-title>
          <iv-dialog-description>
            {{ event.start | date: format(event) }}
            @if (event.end) {
              to {{ event.end | date: format(event) }}
            }
          </iv-dialog-description>
        </iv-dialog-header>
        <iv-dialog-footer>
          <button ivButton type="button" variant="outline" ivDialogClose>Close</button>
        </iv-dialog-footer>
      }
    </ng-template>
  `,
})
export default class CalendarPage {
  private readonly dialog = inject(IvDialog);
  private readonly details = viewChild.required<TemplateRef<unknown>>('details');

  protected readonly api = inject(DashboardApi);
  protected readonly date = signal(TODAY);
  protected readonly picked = signal<IvEventCalendarEvent | null>(null);

  protected format(event: IvEventCalendarEvent): string {
    return event.allDay ? 'EEEE d MMMM' : 'EEEE d MMMM, HH:mm';
  }

  protected open(event: IvEventCalendarEvent): void {
    this.picked.set(event);
    this.dialog.open(this.details());
  }
}

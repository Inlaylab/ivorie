---
title: Event Calendar
description: Events in month, week and day views.
section: component
entry: '@inlaylab/ivorie/event-calendar'
---

To pick a date, use the [calendar](docs/calendar).

## Usage

```ts
import { IvEventCalendar, IvEventCalendarEvent } from '@inlaylab/ivorie/event-calendar';
```

```html
<iv-event-calendar [events]="events" [(view)]="view" [(date)]="date" (eventSelect)="open($event)" />
```

## API

### iv-event-calendar

| Name | Type | Default | Description |
|---|---|---|---|
| `events` | `IvEventCalendarEvent[]` | `[]` | `{ id, title, start, end?, allDay? }` with `Date` values. |
| `view` | `'month' \| 'week' \| 'day'` (two-way) | `'month'` | The shown view. |
| `date` | `Date` (two-way) | today | The chosen day. It picks the month, week or day shown. |
| `weekStartsOn` | `0` to `6` | from the locale | First column, `0` is Sunday. |
| `locale` | `string` | `LOCALE_ID` | BCP 47 tag for dates and times. |
| `class` | `string` | `''` | Added to the host. |

Outputs:

| Name | Payload | Description |
|---|---|---|
| `eventSelect` | `IvEventCalendarEvent` | An event was chosen. |
| `daySelect` | `Date` | A day was chosen, in the grid or in the week and day headings. |

## Accessibility

- Month view is a `role="grid"`. One day is in the tab order.
- Arrow keys move by day and week. Home and End go to the ends of the week. Page Up and Page Down move by month, with Shift by year.
- Tab from the chosen day reaches its events. Events are buttons, named with their title and time.
- Each day's name says how many events it has.

## Notes

- For a timed event, `end` is the moment it ends. Without it the event is one hour long. For an all-day event, `end` is its last day.
- Month view shows three events per day. "+N more" opens the day view.
- Narrow containers show dots in the month grid and list the chosen day's events below it.
- Pass a `date` when the page is prerendered, so the server and the browser show the same month.
- To add events, listen to `daySelect` and change `events`. The calendar does not drag or edit them.

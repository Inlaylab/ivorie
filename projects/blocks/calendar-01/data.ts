import type { IvEventCalendarEvent } from '@inlaylab/ivorie/event-calendar'

export interface TeamEvent extends IvEventCalendarEvent {
  owner: string
}

export const people = ['Ana Ruiz', 'Ben Okafor', 'Mei Lin', 'Sam Patel']

/** The day the calendar opens on. Use `new Date()` with real data. */
export const today = new Date(2026, 10, 23)

const at = (day: number, hour: number, minute = 0) => new Date(2026, 10, day, hour, minute)

export const events: TeamEvent[] = [
  { id: 'e1', title: 'Release review', start: at(23, 10), end: at(23, 11), owner: 'Ana Ruiz' },
  { id: 'e2', title: 'Deploy API 4.2', start: at(24, 14), end: at(24, 15, 30), owner: 'Ben Okafor' },
  { id: 'e3', title: 'Agent runtime demo', start: at(19, 16), end: at(19, 17), owner: 'Mei Lin' },
  { id: 'e4', title: 'On call: Sam', start: at(16, 0), end: at(22, 0), allDay: true, owner: 'Sam Patel' },
  { id: 'e5', title: 'Release freeze', start: at(26, 0), end: at(27, 0), allDay: true, owner: 'Ana Ruiz' },
  { id: 'e6', title: 'Incident review', start: at(13, 9, 30), end: at(13, 10, 30), owner: 'Sam Patel' },
  { id: 'e7', title: 'Usage pricing sync', start: at(5, 11), end: at(5, 12), owner: 'Ben Okafor' },
]

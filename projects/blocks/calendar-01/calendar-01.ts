import { ChangeDetectionStrategy, Component, ElementRef, TemplateRef, inject, signal, viewChild } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvCheckbox } from '@inlaylab/ivorie/checkbox'
import { IV_DIALOG_IMPORTS, IvDialog, IvDialogRef } from '@inlaylab/ivorie/dialog'
import { IvEventCalendar, IvEventCalendarEvent, IvEventCalendarView } from '@inlaylab/ivorie/event-calendar'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select'
import { TeamEvent, events, people, today } from './data'

export const meta = {
  title: 'Calendar 01',
  description: 'A team calendar with month, week and day views, and a dialog to add, edit and delete events.',
  category: 'calendar',
  tags: ['events', 'dialog', 'schedule'],
}

/** The form as the inputs hold it: days are `YYYY-MM-DD`, times are `HH:mm`. */
interface Draft {
  id: string | null
  title: string
  date: string
  last: string
  allDay: boolean
  start: string
  end: string
  owner: string
}

const pad = (n: number) => String(n).padStart(2, '0')
const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const clock = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`

/** Local time: `new Date('2026-11-23')` alone would be UTC. */
const moment = (day: string, time = '00:00') => new Date(`${day}T${time}`)

/** The team calendar. Replace the data and send `save` and `remove` to your API. */
@Component({
  selector: 'app-calendar-01',
  imports: [IvButton, IvCheckbox, IV_DIALOG_IMPORTS, IvEventCalendar, IV_INPUT_IMPORTS, IV_NATIVE_SELECT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-5xl flex-col gap-4">
      <header class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-xl font-semibold">Team calendar</h1>
          <p class="text-muted-foreground text-sm">Releases, reviews and who is on call.</p>
        </div>
        <button #create ivButton type="button" class="pointer-coarse:h-11" data-new (click)="openNew()">New event</button>
      </header>
      <iv-event-calendar [events]="list()" [(date)]="date" [(view)]="view" (eventSelect)="openEvent($event)" />
    </div>

    <ng-template #form>
      <form class="flex min-h-0 flex-col gap-4" novalidate (submit)="$event.preventDefault(); save()">
        <iv-dialog-header>
          <iv-dialog-title>{{ draft().id ? 'Edit event' : 'New event' }}</iv-dialog-title>
          <iv-dialog-description>Everyone in the workspace sees it.</iv-dialog-description>
        </iv-dialog-header>
        <iv-dialog-body>
          <div class="flex flex-col gap-1">
            <label ivLabel for="calendar-01-title">Title</label>
            <input ivInput id="calendar-01-title" autocomplete="off" [value]="draft().title" (input)="patch({ title: $any($event.target).value })" />
          </div>
          <div class="flex flex-col gap-1">
            <label ivLabel for="calendar-01-owner">Owner</label>
            <iv-native-select class="w-full">
              <select ivNativeSelect id="calendar-01-owner" class="w-full" (change)="patch({ owner: $any($event.target).value })">
                @for (p of people; track p) {
                  <option ivNativeSelectOption [value]="p" [selected]="p === draft().owner">{{ p }}</option>
                }
              </select>
            </iv-native-select>
          </div>
          <label class="flex min-h-11 items-center gap-2 text-sm">
            <iv-checkbox [checked]="draft().allDay" (checkedChange)="patch({ allDay: $event })" />
            All day
          </label>
          <div class="grid grid-cols-2 gap-3">
            <div class="flex flex-col gap-1">
              <label ivLabel for="calendar-01-date">First day</label>
              <input ivInput type="date" id="calendar-01-date" [value]="draft().date" (input)="moveTo($any($event.target).value)" />
            </div>
            <div class="flex flex-col gap-1">
              <label ivLabel for="calendar-01-last">Last day</label>
              <input ivInput type="date" id="calendar-01-last" [value]="draft().last" (input)="patch({ last: $any($event.target).value })" />
            </div>
            @if (!draft().allDay) {
              <div class="flex flex-col gap-1">
                <label ivLabel for="calendar-01-start">Starts</label>
                <input ivInput type="time" id="calendar-01-start" [value]="draft().start" (input)="patch({ start: $any($event.target).value })" />
              </div>
              <div class="flex flex-col gap-1">
                <label ivLabel for="calendar-01-end">Ends</label>
                <input ivInput type="time" id="calendar-01-end" [value]="draft().end" (input)="patch({ end: $any($event.target).value })" />
              </div>
            }
          </div>
          @if (error()) {
            <p role="alert" class="text-destructive text-sm">{{ error() }}</p>
          }
        </iv-dialog-body>
        <iv-dialog-footer>
          @if (draft().id) {
            <button ivButton type="button" variant="destructive" class="sm:mr-auto" data-delete (click)="remove()">
              {{ confirming() ? 'Confirm delete' : 'Delete' }}
            </button>
          }
          <button ivButton type="button" variant="outline" ivDialogClose>Cancel</button>
          <button ivButton type="submit">Save event</button>
        </iv-dialog-footer>
      </form>
    </ng-template>
  `,
})
export class Calendar01 {
  protected readonly people = people
  protected readonly list = signal(events)
  protected readonly date = signal(today)
  protected readonly view = signal<IvEventCalendarView>('month')
  protected readonly draft = signal<Draft>(this.blank())
  protected readonly error = signal('')
  protected readonly confirming = signal(false)

  private readonly dialog = inject(IvDialog)
  private readonly form = viewChild.required<TemplateRef<unknown>>('form')
  private readonly create = viewChild.required<unknown, ElementRef<HTMLElement>>('create', { read: ElementRef })
  private ref?: IvDialogRef
  private nextId = 1

  private blank(day = today): Draft {
    return { id: null, title: '', date: isoDay(day), last: isoDay(day), allDay: false, start: '10:00', end: '11:00', owner: people[0] }
  }

  protected openNew(): void {
    this.open(this.blank(this.date()))
  }

  protected openEvent({ id }: IvEventCalendarEvent): void {
    const event = this.list().find((e) => e.id === id)!
    const end = event.end ?? (event.allDay ? event.start : new Date(event.start.getTime() + 3_600_000))
    this.open({
      id,
      title: event.title,
      date: isoDay(event.start),
      last: isoDay(end),
      allDay: !!event.allDay,
      start: event.allDay ? '10:00' : clock(event.start),
      end: event.allDay ? '11:00' : clock(end),
      owner: event.owner,
    })
  }

  private open(draft: Draft): void {
    this.draft.set(draft)
    this.error.set('')
    this.confirming.set(false)
    this.ref = this.dialog.open(this.form())
  }

  protected patch(change: Partial<Draft>): void {
    this.draft.update((d) => ({ ...d, ...change }))
  }

  /** A new first day takes the last day along, so the length stays. */
  protected moveTo(date: string): void {
    const { date: was, last } = this.draft()
    const days = Math.round((+moment(last) - +moment(was)) / 86_400_000)
    const to = moment(date)
    to.setDate(to.getDate() + days)
    this.patch({ date, last: Number.isNaN(+to) ? last : isoDay(to) })
  }

  protected save(): void {
    const d = this.draft()
    const start = moment(d.date, d.allDay ? undefined : d.start)
    const end = moment(d.last, d.allDay ? undefined : d.end)
    if (!d.title.trim()) return this.error.set('Give the event a title.')
    if (Number.isNaN(+start) || Number.isNaN(+end)) return this.error.set('Fill in every day and time.')
    if (d.allDay ? end < start : end <= start) return this.error.set('The end must be after the start.')
    const saved: TeamEvent = { id: d.id ?? `new-${this.nextId++}`, title: d.title.trim(), start, end, allDay: d.allDay, owner: d.owner }
    this.list.update((all) => (d.id ? all.map((e) => (e.id === d.id ? saved : e)) : [...all, saved]))
    this.date.set(moment(d.date))
    this.ref?.close()
  }

  protected remove(): void {
    if (!this.confirming()) return this.confirming.set(true)
    this.list.update((all) => all.filter((e) => e.id !== this.draft().id))
    this.ref?.close()
    // The event that opened the dialog is gone, so focus has nowhere to return to.
    this.create().nativeElement.focus()
  }
}

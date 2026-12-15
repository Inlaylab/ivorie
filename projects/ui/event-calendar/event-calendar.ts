import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  LOCALE_ID,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import type { IvWeekday } from '@inlaylab/ivorie/calendar'
import { IvIdGenerator, cn, ivWeekStart } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'

export type IvEventCalendarView = 'month' | 'week' | 'day'

export interface IvEventCalendarEvent {
  id: string
  title: string
  start: Date
  /** Timed events: the moment it ends (default 1 hour). All-day events: the last day, included. */
  end?: Date
  allDay?: boolean
}

interface Item {
  event: IvEventCalendarEvent
  allDay: boolean
  start: Date
  /** Excluded. */
  end: Date
  time: string
  label: string
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

/** Same day of the month `n` months later, clamped to that month's last day. */
function addMonths(d: Date, n: number): Date {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate()
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last))
}

function isoDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Places a day's timed events by wall clock; events that overlap share the width. */
function placeDay(items: Item[], day: Date) {
  const next = addDays(day, 1)
  const minutes = (d: Date) => d.getHours() * 60 + d.getMinutes()
  const spans = items
    .filter((item) => !item.allDay)
    .map((item) => {
      const from = item.start < day ? 0 : Math.min(minutes(item.start), 1410)
      const to = item.end >= next ? 1440 : minutes(item.end)
      // At least half an hour tall, so a short event stays readable.
      return { item, from, to: Math.max(to, from + 30), column: 0, columns: 1 }
    })
    .sort((a, b) => a.from - b.from || b.to - a.to)

  let group: typeof spans = []
  let ends: number[] = []
  const close = () => {
    for (const span of group) span.columns = ends.length
    group = []
    ends = []
  }
  for (const span of spans) {
    if (ends.length && span.from >= Math.max(...ends)) close()
    const free = ends.findIndex((end) => end <= span.from)
    span.column = free < 0 ? ends.length : free
    ends[span.column] = span.to
    group.push(span)
  }
  close()

  return spans.map(({ item, from, to, column, columns }) => ({
    item,
    top: (from / 1440) * 100,
    height: ((to - from) / 1440) * 100,
    left: (column / columns) * 100,
    width: 100 / columns,
  }))
}

const KEY_STEP: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

/** Events in a month grid, or in a week or day hour grid. */
@Component({
  selector: 'iv-event-calendar',
  imports: [IvButton, IvIcon],
  host: { 'data-slot': 'event-calendar', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-2">
      <div class="flex items-center gap-1">
        <button ivButton variant="outline" size="icon-sm" class="pointer-coarse:size-11" [attr.aria-label]="'Previous ' + view()" (click)="move(-1)">
          <svg ivIcon="chevron-left" class="size-4 rtl:rotate-180" aria-hidden="true"></svg>
        </button>
        <button ivButton variant="outline" size="sm" class="pointer-coarse:min-h-11" data-slot="event-calendar-today" (click)="goToday()">
          Today
        </button>
        <button ivButton variant="outline" size="icon-sm" class="pointer-coarse:size-11" [attr.aria-label]="'Next ' + view()" (click)="move(1)">
          <svg ivIcon="chevron-right" class="size-4 rtl:rotate-180" aria-hidden="true"></svg>
        </button>
      </div>
      <div [id]="titleId" aria-live="polite" data-slot="event-calendar-title" class="cn-event-calendar-title me-auto">
        {{ title() }}
      </div>
      <div role="group" aria-label="View" class="flex gap-1">
        @for (v of views; track v.value) {
          <button
            ivButton
            size="sm"
            class="pointer-coarse:min-h-11"
            [variant]="view() === v.value ? 'secondary' : 'ghost'"
            [attr.data-view]="v.value"
            [attr.aria-pressed]="view() === v.value"
            (click)="view.set(v.value)"
          >
            {{ v.label }}
          </button>
        }
      </div>
    </div>

    @if (view() === 'month') {
      <table role="grid" [attr.aria-labelledby]="titleId" class="cn-event-calendar-frame w-full table-fixed border-collapse">
        <thead>
          <tr>
            @for (w of weekdays(); track $index) {
              <th scope="col" [attr.aria-label]="w.long" class="cn-event-calendar-weekday">{{ w.short }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (week of weeks(); track week[0].key) {
            <tr>
              @for (cell of week; track cell.key) {
                <td
                  role="gridcell"
                  class="cn-event-calendar-cell p-0.5 align-top @lg:h-28 @lg:p-1"
                  [attr.aria-selected]="cell.selected"
                  [attr.data-outside]="cell.outside || null"
                  (keydown)="onKeydown($event, cell.date)"
                >
                  <button
                    type="button"
                    class="cn-event-calendar-day flex min-h-11 w-full flex-col items-center justify-center gap-1 outline-none @lg:min-h-0 @lg:items-start"
                    [attr.data-day]="cell.key"
                    [attr.tabindex]="cell.selected ? 0 : -1"
                    [attr.aria-label]="cell.label"
                    [attr.aria-current]="cell.today ? 'date' : null"
                    (click)="selectDay(cell.date)"
                  >
                    <span class="cn-event-calendar-number grid size-6 place-items-center tabular-nums">{{ cell.date.getDate() }}</span>
                    <span aria-hidden="true" class="flex h-1.5 gap-0.5 @lg:hidden">
                      @for (item of cell.items.slice(0, 3); track item.event.id) {
                        <span class="cn-event-calendar-dot size-1.5"></span>
                      }
                    </span>
                  </button>
                  <div class="mt-0.5 hidden flex-col gap-0.5 @lg:flex">
                    @for (item of cell.items.slice(0, 3); track item.event.id) {
                      <button
                        type="button"
                        class="cn-event-calendar-event flex w-full items-baseline gap-1 text-start outline-none"
                        [attr.data-event]="item.event.id"
                        [attr.tabindex]="cell.selected ? 0 : -1"
                        [attr.aria-label]="item.label"
                        (click)="eventSelect.emit(item.event)"
                      >
                        <span class="truncate">{{ item.event.title }}</span>&ngsp;
                        <span class="ms-auto shrink-0 opacity-70 @max-3xl:hidden">{{ item.time }}</span>
                      </button>
                    }
                    @if (cell.items.length > 3) {
                      <button
                        type="button"
                        data-slot="event-calendar-more"
                        class="cn-event-calendar-more w-full text-start outline-none"
                        [attr.tabindex]="cell.selected ? 0 : -1"
                        (click)="openDay(cell.date)"
                      >
                        +{{ cell.items.length - 3 }} more
                      </button>
                    }
                  </div>
                </td>
              }
            </tr>
          }
        </tbody>
      </table>

      <!-- Narrow: the grid shows dots, so the chosen day's events are listed here. -->
      <ul data-slot="event-calendar-agenda" class="flex flex-col gap-1 @lg:hidden" [attr.aria-label]="'Events on ' + fullDate(day())">
        @for (item of agenda(); track item.event.id) {
          <li>
            <button
              type="button"
              class="cn-event-calendar-event flex min-h-11 w-full items-center gap-2 text-start outline-none"
              [attr.data-event]="item.event.id"
              [attr.aria-label]="item.label"
              (click)="eventSelect.emit(item.event)"
            >
              <span class="truncate">{{ item.event.title }}</span>&ngsp;
              <span class="ms-auto shrink-0 opacity-70">{{ item.allDay ? 'All day' : item.time }}</span>
            </button>
          </li>
        } @empty {
          <li class="cn-event-calendar-empty">No events</li>
        }
      </ul>
    } @else {
      <div #scroller role="region" tabindex="0" [attr.aria-labelledby]="titleId" class="cn-event-calendar-frame max-h-[36rem] overflow-auto outline-none">
        <div [class.min-w-xl]="view() === 'week'">
          <div class="cn-event-calendar-sticky sticky top-0 z-10">
            <div class="grid" [style.grid-template-columns]="template()">
              <span></span>
              @for (col of columns(); track col.key) {
                <button
                  type="button"
                  class="cn-event-calendar-day cn-event-calendar-weekday min-h-11 outline-none"
                  [attr.data-day]="col.key"
                  [attr.aria-label]="col.label"
                  [attr.aria-current]="col.today ? 'date' : null"
                  (click)="selectDay(col.date)"
                >
                  {{ col.heading }}
                </button>
              }
            </div>
            <div data-slot="event-calendar-all-day" class="grid" [style.grid-template-columns]="template()">
              <span class="cn-event-calendar-hour">All day</span>
              @for (col of columns(); track col.key) {
                <div role="group" [attr.aria-label]="'All day, ' + col.label" class="cn-event-calendar-column flex min-h-8 min-w-0 flex-col gap-0.5 p-0.5">
                  @for (item of col.allDay; track item.event.id) {
                    <button
                      type="button"
                      class="cn-event-calendar-event w-full truncate text-start outline-none pointer-coarse:min-h-11"
                      [attr.data-event]="item.event.id"
                      [attr.aria-label]="item.label"
                      (click)="eventSelect.emit(item.event)"
                    >
                      {{ item.event.title }}
                    </button>
                  }
                </div>
              }
            </div>
          </div>
          <div class="grid" [style.grid-template-columns]="template()">
            <div aria-hidden="true">
              @for (hour of hours(); track $index) {
                <div class="cn-event-calendar-hour h-12">{{ hour }}</div>
              }
            </div>
            @for (col of columns(); track col.key) {
              <div role="group" [attr.aria-label]="col.label" data-slot="event-calendar-day-column" class="cn-event-calendar-column cn-event-calendar-lines relative h-[72rem] min-w-0">
                @for (block of col.blocks; track block.item.event.id) {
                  <button
                    type="button"
                    class="cn-event-calendar-block absolute flex flex-col overflow-hidden text-start outline-none"
                    [style.top.%]="block.top"
                    [style.height.%]="block.height"
                    [style.left.%]="block.left"
                    [style.width.%]="block.width"
                    [attr.data-event]="block.item.event.id"
                    [attr.aria-label]="block.item.label"
                    (click)="eventSelect.emit(block.item.event)"
                  >
                    <span class="w-full truncate">{{ block.item.event.title }}</span>&ngsp;
                    <span class="w-full truncate opacity-70">{{ block.item.time }}</span>
                  </button>
                }
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class IvEventCalendar {
  readonly events = input<readonly IvEventCalendarEvent[]>([])
  readonly view = model<IvEventCalendarView>('month')
  /** The chosen day. It picks the month, week or day shown. */
  readonly date = model(new Date())
  /** First column, 0 = Sunday. Default: from the locale. */
  readonly weekStartsOn = input<IvWeekday>()
  /** BCP 47 tag. Default: `LOCALE_ID`. */
  readonly locale = input<string>()
  readonly class = input('')

  readonly eventSelect = output<IvEventCalendarEvent>()
  readonly daySelect = output<Date>()

  private readonly localeId = inject(LOCALE_ID)
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef)
  private readonly injector = inject(Injector)
  private readonly scroller = viewChild<ElementRef<HTMLElement>>('scroller')
  protected readonly titleId = inject(IvIdGenerator).next('iv-event-calendar')
  protected readonly views = [
    { value: 'month', label: 'Month' },
    { value: 'week', label: 'Week' },
    { value: 'day', label: 'Day' },
  ] as const

  // Read after the first render, so server and client paint the same.
  private readonly today = signal('')

  protected readonly classes = computed(() => cn('cn-event-calendar @container flex w-full flex-col gap-3', this.class()))

  private readonly formats = computed(() => {
    const locale = this.locale() ?? this.localeId
    const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options)
    return {
      time: format({ hour: 'numeric', minute: '2-digit' }),
      hour: format({ hour: 'numeric' }),
      full: format({ weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
      month: format({ month: 'long', year: 'numeric' }),
      range: format({ month: 'short', day: 'numeric', year: 'numeric' }),
      heading: format({ weekday: 'short', day: 'numeric' }),
      short: format({ weekday: 'short' }),
      long: format({ weekday: 'long' }),
    }
  })

  private readonly weekStart = computed(() => this.weekStartsOn() ?? ivWeekStart(this.locale() ?? this.localeId))
  protected readonly day = computed(() => startOfDay(this.date()))
  private readonly weekFirst = computed(() => addDays(this.day(), -((this.day().getDay() - this.weekStart() + 7) % 7)))

  // All-day first, then by start, longer first.
  private readonly items = computed<Item[]>(() => {
    const { time } = this.formats()
    return this.events()
      .map((event) => {
        const allDay = !!event.allDay
        const start = allDay ? startOfDay(event.start) : event.start
        const given = event.end && event.end > event.start ? event.end : null
        const end = allDay ? addDays(startOfDay(given ?? start), 1) : (given ?? new Date(start.getTime() + 3_600_000))
        const when = allDay ? 'all day' : [start, ...(given ? [given] : [])].map((d) => time.format(d)).join(' – ')
        return { event, allDay, start, end, time: allDay ? '' : time.format(start), label: `${event.title}, ${when}` }
      })
      .sort((a, b) => Number(b.allDay) - Number(a.allDay) || +a.start - +b.start || +b.end - +a.end)
  })

  private itemsOn(day: Date): Item[] {
    const next = addDays(day, 1)
    return this.items().filter((item) => item.start < next && item.end > day)
  }

  protected readonly agenda = computed(() => this.itemsOn(this.day()))

  protected readonly title = computed(() => {
    const { month, range, full } = this.formats()
    if (this.view() === 'month') return month.format(this.day())
    if (this.view() === 'week') return range.formatRange(this.weekFirst(), addDays(this.weekFirst(), 6))
    return full.format(this.day())
  })

  protected readonly weekdays = computed(() => {
    const { short, long } = this.formats()
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(this.weekFirst(), i)
      return { short: short.format(d), long: long.format(d) }
    })
  })

  protected readonly weeks = computed(() => {
    const day = this.day()
    const first = new Date(day.getFullYear(), day.getMonth(), 1)
    const offset = (first.getDay() - this.weekStart() + 7) % 7
    const length = new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate()
    return Array.from({ length: Math.ceil((offset + length) / 7) }, (_, week) =>
      Array.from({ length: 7 }, (_, i) => {
        const date = addDays(first, week * 7 + i - offset)
        const items = this.itemsOn(date)
        const key = isoDay(date)
        const count = items.length ? `, ${items.length} ${items.length === 1 ? 'event' : 'events'}` : ''
        return {
          date,
          key,
          items,
          label: this.fullDate(date) + count,
          outside: date.getMonth() !== day.getMonth(),
          selected: key === isoDay(day),
          today: key === this.today(),
        }
      }),
    )
  })

  protected readonly columns = computed(() => {
    const week = this.view() === 'week'
    const first = week ? this.weekFirst() : this.day()
    return Array.from({ length: week ? 7 : 1 }, (_, i) => {
      const date = addDays(first, i)
      const items = this.itemsOn(date)
      const key = isoDay(date)
      return {
        date,
        key,
        today: key === this.today(),
        heading: this.formats().heading.format(date),
        label: this.fullDate(date),
        allDay: items.filter((item) => item.allDay),
        blocks: placeDay(items, date),
      }
    })
  })

  protected readonly template = computed(() => `3.5rem repeat(${this.columns().length}, minmax(0, 1fr))`)

  // A day without a clock change, so every hour has its own label.
  protected readonly hours = computed(() =>
    Array.from({ length: 24 }, (_, hour) => (hour ? this.formats().hour.format(new Date(2024, 0, 7, hour)) : '')),
  )

  constructor() {
    afterNextRender(() => this.today.set(isoDay(new Date())))
    // A new hour grid opens at 7:00, not at midnight.
    afterRenderEffect(() => {
      const el = this.scroller()?.nativeElement
      const column = el?.querySelector<HTMLElement>('[data-slot="event-calendar-day-column"]')
      if (el && column) el.scrollTop = (column.offsetHeight * 7) / 24
    })
  }

  protected fullDate(date: Date): string {
    return this.formats().full.format(date)
  }

  protected move(step: number): void {
    const view = this.view()
    this.date.set(view === 'month' ? addMonths(this.day(), step) : addDays(this.day(), view === 'week' ? 7 * step : step))
  }

  protected goToday(): void {
    this.date.set(startOfDay(new Date()))
  }

  protected selectDay(day: Date): void {
    this.date.set(day)
    this.daySelect.emit(day)
  }

  protected openDay(day: Date): void {
    this.date.set(day)
    this.view.set('day')
    this.focusDay(day)
  }

  // WAI-ARIA date grid. Enter and Space reach the native button as a click.
  protected onKeydown(event: KeyboardEvent, from: Date): void {
    const weekday = (from.getDay() - this.weekStart() + 7) % 7
    let target: Date
    if (event.key in KEY_STEP) target = addDays(from, KEY_STEP[event.key])
    else if (event.key === 'Home') target = addDays(from, -weekday)
    else if (event.key === 'End') target = addDays(from, 6 - weekday)
    else if (event.key === 'PageUp') target = addMonths(from, event.shiftKey ? -12 : -1)
    else if (event.key === 'PageDown') target = addMonths(from, event.shiftKey ? 12 : 1)
    else return
    event.preventDefault()
    this.date.set(target)
    this.focusDay(target)
  }

  private focusDay(day: Date): void {
    afterNextRender(
      () => this.host.nativeElement.querySelector<HTMLElement>(`button[data-day="${isoDay(day)}"]`)?.focus(),
      { injector: this.injector },
    )
  }
}

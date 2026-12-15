import { ChangeDetectionStrategy, Component, LOCALE_ID, computed, inject, input, linkedSignal, numberAttribute } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'
import { tooltipPanelClasses } from '@inlaylab/ivorie/tooltip'

export type IvHeatmapMode = 'calendar' | 'cohort'

export interface IvHeatmapDay {
  /** `YYYY-MM-DD`, or a `Date` read in local time. */
  date: string | Date
  value: number
}

export interface IvHeatmapRow {
  label: string
  values: number[]
}

interface Cell {
  /** Shown in the cell (cohort). */
  text: string
  /** The accessible name, when the cell has no text (calendar). */
  name: string | null
  tip: string
  level: number
}

interface Header {
  label: string
  shown: boolean
  span: number
}

interface Grid {
  columns: Header[]
  rows: { label: string; shown: boolean; cells: (Cell | null)[] }[]
}

type Position = { row: number; col: number }

const DAY = 86_400_000

/** Midnight UTC of the day, so the weeks do not depend on the time zone of the server. */
function day(date: string | Date): number {
  if (date instanceof Date) return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  return Date.parse(date.slice(0, 10))
}

/**
 * A grid of cells shaded by value. `calendar` has a column per week and a row per weekday, like a
 * contribution graph. `cohort` has a row per cohort and shows each value in its cell.
 * One tab stop: arrow keys move between cells, and the hovered or focused cell shows its tooltip.
 */
@Component({
  selector: 'iv-heatmap',
  host: {
    'data-slot': 'heatmap',
    '[attr.data-mode]': 'mode()',
    '[class]': 'classes()',
    // The name goes to the table.
    '[attr.aria-label]': 'null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overflow-x-auto" (scroll)="tip.set(null)">
      <table role="grid" class="cn-heatmap-grid border-separate" [attr.aria-label]="name()">
        <thead>
          <tr>
            <td></td>
            @for (header of grid().columns; track $index) {
              <th scope="col" class="cn-heatmap-label relative h-4" [attr.colspan]="header.span">
                <!-- A month label is wider than its cells: out of flow, so it widens no column. -->
                <span [class]="!header.shown ? 'sr-only' : mode() === 'calendar' ? 'absolute top-0 left-0' : ''">{{ header.label }}</span>
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of grid().rows; track $index; let r = $index) {
            <tr>
              <th scope="row" class="cn-heatmap-label pr-2 text-left whitespace-nowrap">
                <span [class.sr-only]="!row.shown">{{ row.label }}</span>
              </th>
              @for (cell of row.cells; track $index; let c = $index) {
                @if (cell) {
                  <td
                    data-slot="heatmap-cell"
                    [class]="cellClasses()"
                    [style.--iv-heatmap-level]="cell.level"
                    [attr.data-level]="cell.level"
                    [attr.data-position]="r + '-' + c"
                    [attr.aria-label]="cell.name"
                    [attr.tabindex]="tabStop()?.row === r && tabStop()?.col === c ? 0 : -1"
                    (pointerenter)="show($event, cell)"
                    (pointerleave)="tip.set(null)"
                    (focus)="focused.set({ row: r, col: c }); show($event, cell)"
                    (blur)="tip.set(null)"
                    (keydown)="onKey($event, r, c)"
                  >{{ cell.text }}</td>
                } @else {
                  <td></td>
                }
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
    @if (tip(); as t) {
      <span data-slot="heatmap-tooltip" aria-hidden="true" [class]="tipClasses" [style.left.px]="t.left" [style.top.px]="t.top">
        {{ t.text }}
      </span>
    }
  `,
})
export class IvHeatmap {
  readonly mode = input<IvHeatmapMode>('calendar')
  /** Calendar mode. Days between the first and last date that are missing count as 0. */
  readonly data = input<IvHeatmapDay[]>([])
  /** Cohort mode. */
  readonly rows = input<IvHeatmapRow[]>([])
  /** Cohort mode: the column labels. */
  readonly columns = input<string[]>([])
  /** The value of the strongest shade. Default: the largest value. */
  readonly max = input(undefined, {
    transform: (v: unknown) => (v === undefined || v === null || v === '' ? undefined : numberAttribute(v)),
  })
  /** Formats a value, for the cells and the tooltip. */
  readonly formatter = input<(value: number) => string>()
  readonly ariaLabel = input('', { alias: 'aria-label' })
  readonly class = input('')

  private readonly locale = inject(LOCALE_ID)

  protected readonly name = computed(() => this.ariaLabel() || (this.mode() === 'cohort' ? 'Cohorts' : 'Activity by day'))

  protected readonly grid = computed<Grid>(() => (this.mode() === 'cohort' ? this.cohort() : this.calendar()))

  private readonly format = computed(() => {
    const number = new Intl.NumberFormat(this.locale)
    return this.formatter() ?? ((v: number) => number.format(v))
  })

  private level(value: number, max: number): number {
    return value > 0 && max > 0 ? Math.min(4, Math.ceil((value / max) * 4)) : 0
  }

  private cohort(): Grid {
    const rows = this.rows()
    const count = Math.max(this.columns().length, ...rows.map((r) => r.values.length))
    const columns = Array.from({ length: count }, (_, i) => this.columns()[i] ?? String(i + 1))
    const max = this.max() ?? Math.max(0, ...rows.flatMap((r) => r.values).filter(Number.isFinite))
    const format = this.format()
    return {
      columns: columns.map((label) => ({ label, shown: true, span: 1 })),
      rows: rows.map((row) => ({
        label: row.label,
        shown: true,
        cells: columns.map((column, i) => {
          const value = row.values[i]
          if (!Number.isFinite(value)) return null
          const text = format(value)
          return { text, name: null, tip: `${row.label}, ${column}: ${text}`, level: this.level(value, max) }
        }),
      })),
    }
  }

  private calendar(): Grid {
    const values = new Map<number, number>()
    for (const { date, value } of this.data()) {
      const at = day(date)
      if (Number.isFinite(at) && Number.isFinite(value)) values.set(at, (values.get(at) ?? 0) + value)
    }
    if (!values.size) return { columns: [], rows: [] }

    const dates = [...values.keys()].sort((a, b) => a - b)
    const [first, last] = [dates[0], dates[dates.length - 1]]
    // Weeks start on Sunday.
    const origin = first - new Date(first).getUTCDay() * DAY
    const weeks = Math.floor((last - origin) / (7 * DAY)) + 1
    const max = this.max() ?? Math.max(0, ...values.values())
    const format = this.format()
    const style = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(this.locale, { ...options, timeZone: 'UTC' })
    const full = style({ dateStyle: 'medium' })
    const month = style({ month: 'short' })
    const weekday = style({ weekday: 'short' })

    const columns: Header[] = []
    for (let week = 0, previous = ''; week < weeks; week++) {
      const label = month.format(Math.max(first, origin + week * 7 * DAY))
      if (label === previous) columns[columns.length - 1].span++
      else columns.push({ label, shown: false, span: 1 })
      previous = label
    }
    // A month of one week has no room for its name; screen readers still get it.
    for (const column of columns) column.shown = column.span > 1

    return {
      columns,
      rows: Array.from({ length: 7 }, (_, weekdayIndex) => ({
        label: weekday.format(origin + weekdayIndex * DAY),
        shown: weekdayIndex % 2 === 1,
        cells: Array.from({ length: weeks }, (_, week) => {
          const at = origin + (week * 7 + weekdayIndex) * DAY
          if (at < first || at > last) return null
          const value = values.get(at) ?? 0
          const label = `${full.format(at)}: ${format(value)}`
          return { text: '', name: label, tip: label, level: this.level(value, max) }
        }),
      })),
    }
  }

  protected readonly focused = linkedSignal<Grid, Position | null>({ source: this.grid, computation: () => null })

  /** The focused cell, else the latest day (calendar) or the first value (cohort). */
  protected readonly tabStop = computed<Position | null>(() => {
    const focused = this.focused()
    if (focused) return focused
    const filled = this.grid().rows.flatMap((r, row) => r.cells.flatMap((cell, col) => (cell ? [{ row, col }] : [])))
    if (this.mode() === 'cohort') return filled[0] ?? null
    return filled.reduce<Position | null>((best, p) => (!best || p.col >= best.col ? p : best), null)
  })

  // Reset when the data changes: a removed cell may never fire blur or pointerleave.
  protected readonly tip = linkedSignal<Grid, { text: string; left: number; top: number } | null>({
    source: this.grid,
    computation: () => null,
  })

  protected show(event: Event, cell: Cell): void {
    const target = event.currentTarget as HTMLElement
    // Outside the scroll box, so the tooltip is never clipped by it.
    const host = target.closest('[data-slot="heatmap"]')!.getBoundingClientRect()
    const box = target.getBoundingClientRect()
    this.tip.set({ text: cell.tip, left: box.left - host.left + box.width / 2, top: box.top - host.top })
  }

  protected onKey(event: KeyboardEvent, row: number, col: number): void {
    if (event.key === 'Escape') return this.tip.set(null)
    const rows = this.grid().rows
    const width = rows[row].cells.length
    const filled = (r: number, c: number) => !!rows[r]?.cells[c]
    let next: Position | undefined
    if (event.key === 'ArrowRight') next = { row, col: col + 1 }
    else if (event.key === 'ArrowLeft') next = { row, col: col - 1 }
    else if (event.key === 'ArrowDown') next = { row: row + 1, col }
    else if (event.key === 'ArrowUp') next = { row: row - 1, col }
    else if (event.key === 'Home' || event.key === 'End') {
      const cols = Array.from({ length: width }, (_, c) => c).filter((c) => filled(row, c))
      next = { row, col: event.key === 'Home' ? cols[0] : cols[cols.length - 1] }
    } else return
    event.preventDefault()
    if (!filled(next.row, next.col)) return
    const table = (event.currentTarget as HTMLElement).closest('table')!
    table.querySelector<HTMLElement>(`[data-position="${next.row}-${next.col}"]`)?.focus()
  }

  protected readonly tipClasses = cn(
    tooltipPanelClasses(''),
    'cn-heatmap-tooltip pointer-events-none absolute -mt-1 -translate-x-1/2 -translate-y-full whitespace-nowrap',
  )

  protected readonly cellClasses = computed(() =>
    cn(
      'cn-heatmap-cell outline-none focus-visible:ring-2 focus-visible:ring-ring',
      this.mode() === 'calendar' ? 'size-3 min-w-3 p-0' : 'h-9 min-w-12 px-2 text-center tabular-nums',
    ),
  )

  protected readonly classes = computed(() => cn('cn-heatmap relative block text-xs', this.class()))
}

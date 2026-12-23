import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core'
import { IvBadge } from '@inlaylab/ivorie/badge'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_DATA_TABLE_IMPORTS, ivVirtualRows } from '@inlaylab/ivorie/data-table'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IvJsonViewer } from '@inlaylab/ivorie/json-viewer'
import { IV_TOGGLE_GROUP_IMPORTS } from '@inlaylab/ivorie/toggle-group'
import { Log, logs, record } from './data'

export const meta = {
  title: 'Logs 01',
  description: 'Request logs: thousands of virtual rows, a level filter and a detail panel with a JSON viewer.',
  category: 'tables',
  tags: ['logs', 'virtual', 'json'],
}

/** The request log. Replace the data with your log store's. */
@Component({
  selector: 'app-logs-01',
  imports: [IvBadge, IvButton, IV_DATA_TABLE_IMPORTS, IvIcon, IvJsonViewer, IV_TOGGLE_GROUP_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-6xl flex-col gap-4">
      <header class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-xl font-semibold">Request logs</h1>
          <p class="text-muted-foreground text-sm" aria-live="polite" data-testid="count">{{ shown().length.toLocaleString('en-US') }} requests</p>
        </div>
        <iv-toggle-group type="multiple" variant="outline" aria-label="Show levels" [value]="levels()" (valueChange)="levels.set($any($event))">
          <button ivToggleGroupItem value="info" class="pointer-coarse:min-h-11">Info</button>
          <button ivToggleGroupItem value="warn" class="pointer-coarse:min-h-11">Warn</button>
          <button ivToggleGroupItem value="error" class="pointer-coarse:min-h-11">Error</button>
        </iv-toggle-group>
      </header>
      <div class="grid grid-cols-1 items-start gap-4" [class]="selected() ? '@4xl:grid-cols-[minmax(0,1fr)_22rem]' : ''">
        <iv-table ivDataTableVirtual layout="fixed" role="region" aria-label="Request log" class="min-w-0 rounded-lg border" [virtual]="virtual">
          <thead ivTableHeader ivDataTableStickyHeader class="bg-muted">
            <tr ivTableRow>
              <th ivTableHead class="hidden w-24 @lg:table-cell">Time, UTC</th>
              <th ivTableHead class="w-20">Level</th>
              <th ivTableHead>Request</th>
              <th ivTableHead class="w-16">Status</th>
              <th ivTableHead class="hidden w-24 text-right @2xl:table-cell">Duration</th>
            </tr>
          </thead>
          <tbody ivDataTableBody [rows]="virtual.rows()" [colspan]="5">
            <span ivDataTableEmpty>No request at these levels.</span>
            <tr [ivDataTableSpacer]="virtual.before()"></tr>
            @for (log of virtual.rows(); track log.id; let i = $index) {
              <tr
                ivTableRow
                class="cursor-pointer"
                [ivDataTableVirtualRow]="i"
                [virtual]="virtual"
                [attr.data-state]="selected()?.id === log.id ? 'selected' : null"
                (click)="show(log)"
              >
                <td ivTableCell class="text-muted-foreground hidden py-0 font-mono text-xs @lg:table-cell">{{ log.time.slice(11, 19) }}</td>
                <td ivTableCell class="py-0">
                  <iv-badge [variant]="log.level === 'error' ? 'destructive' : log.level === 'warn' ? 'outline' : 'secondary'">{{ log.level }}</iv-badge>
                </td>
                <td ivTableCell class="py-0">
                  <button type="button" class="block h-10 w-full truncate text-start font-mono text-xs" [attr.aria-label]="'Open request ' + log.id">
                    {{ log.method }} {{ log.path }}
                  </button>
                </td>
                <td ivTableCell class="py-0 tabular-nums">{{ log.status }}</td>
                <td ivTableCell class="hidden py-0 text-right tabular-nums @2xl:table-cell">{{ log.ms.toLocaleString('en-US') }} ms</td>
              </tr>
            }
            <tr [ivDataTableSpacer]="virtual.after()"></tr>
          </tbody>
        </iv-table>
        @if (selected(); as log) {
          <section data-testid="detail" aria-labelledby="logs-01-detail" class="bg-card min-w-0 rounded-lg border p-3" (keydown.escape)="close()">
            <div class="mb-2 flex items-center justify-between gap-2">
              <h2 #heading id="logs-01-detail" tabindex="-1" class="min-w-0 font-mono text-sm font-medium wrap-anywhere">
                {{ log.method }} {{ log.path }}
              </h2>
              <button ivButton variant="ghost" size="icon-sm" type="button" class="pointer-coarse:size-11" aria-label="Close details" (click)="close()">
                <svg ivIcon="x" aria-hidden="true"></svg>
              </button>
            </div>
            <iv-json-viewer class="text-xs" label="Request record" [value]="detail()" [expandDepth]="2" />
          </section>
        }
      </div>
    </div>
  `,
})
export class Logs01 {
  /** The pressed levels. None pressed shows everything. */
  protected readonly levels = signal<string[]>([])
  protected readonly shown = computed(() => (this.levels().length ? logs.filter((l) => this.levels().includes(l.level)) : logs))
  protected readonly virtual = ivVirtualRows(this.shown, { rowHeight: 44, viewportHeight: 384 })
  protected readonly selected = signal<Log | null>(null)
  protected readonly detail = computed(() => this.selected() && record(this.selected()!))

  private readonly host: ElementRef<HTMLElement> = inject(ElementRef)
  private readonly injector = inject(Injector)
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading')

  protected show(log: Log): void {
    this.selected.set(log)
    // The panel sits below the table when narrow: focus brings it into view and says what opened.
    afterNextRender(() => this.heading()?.nativeElement.focus(), { injector: this.injector })
  }

  protected close(): void {
    const el = this.host.nativeElement
    const row = el.querySelector<HTMLElement>(`[aria-label="Open request ${this.selected()?.id}"]`)
    // The row may have scrolled out of the virtual window.
    ;(row ?? el.querySelector<HTMLElement>('[role="region"]'))?.focus()
    this.selected.set(null)
  }
}

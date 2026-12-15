import { CurrencyPipe, DatePipe } from '@angular/common'
import { ChangeDetectionStrategy, Component, ElementRef, computed, signal, viewChild } from '@angular/core'
import { IvBadge } from '@inlaylab/ivorie/badge'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_DATA_TABLE_IMPORTS, IvColumnDef, ivDataTable } from '@inlaylab/ivorie/data-table'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select'
import { Invoice, invoices } from './data'

export const meta = {
  title: 'Invoices 01',
  description: 'Invoices with totals per status, a status filter, sortable columns, paging and mark as paid.',
  category: 'tables',
  tags: ['billing', 'sorting', 'pagination'],
}

const STATUSES: Invoice['status'][] = ['Paid', 'Open', 'Overdue']

const COLUMNS: IvColumnDef<Invoice>[] = [
  { id: 'id', header: 'Invoice', accessor: (i) => i.id, sortable: true },
  { id: 'issued', header: 'Issued', accessor: (i) => i.issued, sortable: true },
  { id: 'amount', header: 'Amount', accessor: (i) => i.amount, sortable: true },
]

const sum = (list: Invoice[]) => list.reduce((total, i) => total + i.amount, 0)

/** The billing list. Replace the data, and record the payment in `markPaid`. */
@Component({
  selector: 'app-invoices-01',
  imports: [
    CurrencyPipe,
    DatePipe,
    IvBadge,
    IvButton,
    IV_CARD_IMPORTS,
    IV_DATA_TABLE_IMPORTS,
    IV_INPUT_IMPORTS,
    IV_NATIVE_SELECT_IMPORTS,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-5xl flex-col gap-4">
      <header class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-xl font-semibold">Invoices</h1>
          <p class="text-muted-foreground text-sm">What Acme customers were billed since September.</p>
        </div>
        <div class="flex items-center gap-2">
          <label ivLabel for="invoices-01-status">Status</label>
          <iv-native-select>
            <select ivNativeSelect id="invoices-01-status" class="pointer-coarse:h-11" (change)="filter($any($event.target).value)">
              <option ivNativeSelectOption value="">All</option>
              @for (s of statuses; track s) {
                <option ivNativeSelectOption [value]="s">{{ s }}</option>
              }
            </select>
          </iv-native-select>
        </div>
      </header>
      <ul class="grid grid-cols-1 gap-4 @lg:grid-cols-3">
        @for (t of totals(); track t.status) {
          <li>
            <iv-card>
              <iv-card-content class="flex flex-col gap-1">
                <p class="text-muted-foreground text-sm">{{ t.status }}, {{ t.count }} invoices</p>
                <p class="text-2xl font-semibold tabular-nums" [attr.data-total]="t.status">{{ t.amount | currency }}</p>
              </iv-card-content>
            </iv-card>
          </li>
        }
      </ul>
      <iv-table class="rounded-lg border">
        <caption class="sr-only">Invoices</caption>
        <thead ivTableHeader>
          <tr ivTableRow>
            <th ivDataTableSort="id" [sort]="table.sort">Invoice</th>
            <th ivDataTableSort="issued" [sort]="table.sort" class="hidden @xl:table-cell">Issued</th>
            <th ivTableHead class="hidden @3xl:table-cell">Due</th>
            <th ivTableHead class="hidden @2xl:table-cell">Status</th>
            <th ivDataTableSort="amount" [sort]="table.sort" class="text-right">Amount</th>
            <th ivTableHead><span class="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody ivDataTableBody [rows]="table.rows()" [colspan]="6">
          <span ivDataTableEmpty>No invoices with this status.</span>
          @for (i of table.rows(); track i.id) {
            <tr ivTableRow>
              <td ivTableCell class="w-full max-w-0">
                <p class="font-medium">{{ i.id }}</p>
                <p class="text-muted-foreground truncate text-xs">{{ i.customer }}, {{ i.plan }} plan</p>
                <!-- The status column is hidden when the table is narrow. -->
                <p class="text-xs @2xl:hidden">{{ i.status }}</p>
              </td>
              <td ivTableCell class="hidden @xl:table-cell">{{ i.issued | date: 'MMM d' }}</td>
              <td ivTableCell class="hidden @3xl:table-cell">{{ i.due | date: 'MMM d' }}</td>
              <td ivTableCell class="hidden @2xl:table-cell">
                <iv-badge [variant]="i.status === 'Paid' ? 'secondary' : i.status === 'Overdue' ? 'destructive' : 'outline'">{{ i.status }}</iv-badge>
              </td>
              <td ivTableCell class="text-right tabular-nums">{{ i.amount | currency }}</td>
              <td ivTableCell class="text-right">
                @if (i.status !== 'Paid') {
                  <button ivButton variant="ghost" size="sm" type="button" class="pointer-coarse:min-h-11" [attr.aria-label]="'Mark ' + i.id + ' as paid'" (click)="markPaid(i)">
                    Mark paid
                  </button>
                }
              </td>
            </tr>
          }
        </tbody>
      </iv-table>
      <p #summary tabindex="-1" class="text-sm" aria-live="polite">
        {{ shown().length }} invoices shown, <span class="font-medium tabular-nums" data-total="shown">{{ shownTotal() | currency }}</span>
      </p>
      <iv-data-table-pagination [pagination]="table.pagination" [pageSizes]="[8, 20, 50]" />
    </div>
  `,
})
export class Invoices01 {
  protected readonly statuses = STATUSES
  private readonly all = signal(invoices)
  protected readonly status = signal('')
  protected readonly shown = computed(() => this.all().filter((i) => !this.status() || i.status === this.status()))
  protected readonly shownTotal = computed(() => sum(this.shown()))
  protected readonly totals = computed(() =>
    STATUSES.map((status) => {
      const list = this.all().filter((i) => i.status === status)
      return { status, count: list.length, amount: sum(list) }
    }),
  )
  protected readonly table = ivDataTable({ data: this.shown, columns: COLUMNS, getRowId: (i) => i.id, pageSize: 8 })

  private readonly summary = viewChild.required<ElementRef<HTMLElement>>('summary')

  protected filter(status: string): void {
    this.status.set(status)
    this.table.pagination.setPage(0)
  }

  protected markPaid(invoice: Invoice): void {
    this.all.update((all) => all.map((i) => (i.id === invoice.id ? { ...i, status: 'Paid' } : i)))
    // The pressed button is gone: keep focus on the line that says what is left.
    this.summary().nativeElement.focus()
  }
}

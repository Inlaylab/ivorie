import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { IvActionBar } from '@inlaylab/ivorie/action-bar';
import { IvBadge } from '@inlaylab/ivorie/badge';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_DATA_TABLE_IMPORTS, IvColumnDef, ivDataTable } from '@inlaylab/ivorie/data-table';
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input';
import { IvToastService } from '@inlaylab/ivorie/toast';
import { Customer, DashboardApi } from './api';

const COLUMNS: IvColumnDef<Customer>[] = [
  { id: 'name', header: 'Name', accessor: (c) => c.name, sortable: true },
  { id: 'plan', header: 'Plan', accessor: (c) => c.plan, sortable: true },
  { id: 'revenue', header: 'Revenue', accessor: (c) => c.revenue, sortable: true },
  { id: 'joined', header: 'Joined', accessor: (c) => c.joined, sortable: true },
];

const STATUS = {
  active: { label: 'Active', variant: 'secondary' },
  trial: { label: 'Trial', variant: 'outline' },
  'past-due': { label: 'Past due', variant: 'destructive' },
} as const;

@Component({
  selector: 'app-customers-page',
  imports: [CurrencyPipe, DatePipe, IvActionBar, IvBadge, IvButton, IV_DATA_TABLE_IMPORTS, IV_INPUT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-4' },
  template: `
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 #heading tabindex="-1" class="cn-font-heading text-2xl font-semibold outline-none">Customers</h1>
        <p class="text-muted-foreground text-sm" aria-live="polite">{{ shown().length }} of {{ api.customers().length }}</p>
      </div>
      <input ivInput type="search" class="w-full @lg:w-64 pointer-coarse:h-11" placeholder="Search by name or email" aria-label="Search customers" (input)="search($any($event.target).value)" />
    </div>

    <iv-table class="rounded-lg border">
      <caption class="sr-only">Customers</caption>
      <thead ivTableHeader>
        <tr ivTableRow>
          <th ivTableHead class="w-10"><iv-data-table-select-all [selection]="table.selection" /></th>
          <th ivDataTableSort="name" [sort]="table.sort">Name</th>
          <th ivDataTableSort="plan" [sort]="table.sort" class="hidden @lg:table-cell">Plan</th>
          <th ivTableHead>Status</th>
          <th ivDataTableSort="revenue" [sort]="table.sort" class="hidden text-right @2xl:table-cell">Revenue a month</th>
          <th ivDataTableSort="joined" [sort]="table.sort" class="hidden @3xl:table-cell">Joined</th>
        </tr>
      </thead>
      <tbody ivDataTableBody [rows]="table.rows()" [colspan]="6">
        <span ivDataTableEmpty>No customer matches this search.</span>
        @for (c of table.rows(); track c.id) {
          <tr ivTableRow [ivDataTableRow]="c.id" [selection]="table.selection">
            <td ivTableCell><iv-data-table-row-select [selection]="table.selection" [rowId]="c.id" [aria-label]="'Select ' + c.name" /></td>
            <td ivTableCell class="w-full max-w-0">
              <p class="truncate font-medium">{{ c.name }}</p>
              <p class="text-muted-foreground truncate text-xs">{{ c.email }}</p>
            </td>
            <td ivTableCell class="hidden @lg:table-cell">{{ c.plan }}</td>
            <td ivTableCell><iv-badge [variant]="status[c.status].variant">{{ status[c.status].label }}</iv-badge></td>
            <td ivTableCell class="hidden text-right tabular-nums @2xl:table-cell">{{ c.revenue | currency: 'USD' : 'symbol' : '1.0-0' }}</td>
            <td ivTableCell class="hidden @3xl:table-cell">{{ c.joined | date: 'd MMM y' }}</td>
          </tr>
        }
      </tbody>
    </iv-table>
    <iv-data-table-pagination [pagination]="table.pagination" />

    <iv-action-bar [count]="table.selection.selected().size" (cleared)="table.selection.clear()">
      <button ivButton variant="outline" size="sm" type="button" (click)="archive()">Archive</button>
    </iv-action-bar>
  `,
})
export default class CustomersPage {
  private readonly toast = inject(IvToastService);
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private readonly query = signal('');

  protected readonly api = inject(DashboardApi);
  protected readonly status = STATUS;
  protected readonly shown = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.api.customers().filter((c) => `${c.name} ${c.email}`.toLowerCase().includes(query));
  });
  protected readonly table = ivDataTable({ data: this.shown, columns: COLUMNS, getRowId: (c) => c.id });

  protected search(query: string): void {
    this.query.set(query);
    // An action must not reach rows the search hides.
    this.table.selection.clear();
    this.table.pagination.setPage(0);
  }

  protected archive(): void {
    const ids = new Set([...this.table.selection.selected()].map(String));
    const undo = this.api.archive(ids);
    this.table.selection.clear();
    // The bar with the button is gone.
    this.heading().nativeElement.focus();
    this.toast.show(`${ids.size} archived`, 'success', { action: { label: 'Undo', onClick: undo } });
  }
}

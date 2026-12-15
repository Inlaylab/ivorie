import { DatePipe } from '@angular/common'
import { ChangeDetectionStrategy, Component, ElementRef, computed, signal, viewChild } from '@angular/core'
import { IvActionBar } from '@inlaylab/ivorie/action-bar'
import { IV_AVATAR_IMPORTS } from '@inlaylab/ivorie/avatar'
import { IvBadge } from '@inlaylab/ivorie/badge'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_DATA_TABLE_IMPORTS, IvColumnDef, ivDataTable } from '@inlaylab/ivorie/data-table'
import { IvFilterField, IvFilterRule, IvFilters, ivApplyFilters } from '@inlaylab/ivorie/filters'
import { Member, members } from './data'

export const meta = {
  title: 'Users 01',
  description: 'A members table with filter chips, row selection, sorting, paging and a floating action bar.',
  category: 'tables',
  tags: ['users', 'filters', 'selection'],
}

const options = (...values: string[]) => values.map((v) => ({ value: v, label: v }))

const FIELDS: IvFilterField[] = [
  { id: 'name', label: 'Name', type: 'text' },
  { id: 'role', label: 'Role', type: 'select', options: options('Owner', 'Admin', 'Developer', 'Viewer') },
  { id: 'status', label: 'Status', type: 'select', options: options('Active', 'Invited', 'Suspended') },
  { id: 'deploys', label: 'Deploys', type: 'number' },
]

const COLUMNS: IvColumnDef<Member>[] = [
  { id: 'name', header: 'Name', accessor: (m) => m.name, sortable: true },
  { id: 'role', header: 'Role', accessor: (m) => m.role, sortable: true },
  { id: 'status', header: 'Status', accessor: (m) => m.status },
  { id: 'deploys', header: 'Deploys', accessor: (m) => m.deploys, sortable: true },
  { id: 'lastActive', header: 'Last active', accessor: (m) => m.lastActive, sortable: true },
]

/** The workspace members. Replace the data and send the two actions to your API. */
@Component({
  selector: 'app-users-01',
  imports: [DatePipe, IvActionBar, IV_AVATAR_IMPORTS, IvBadge, IvButton, IV_DATA_TABLE_IMPORTS, IvFilters],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-5xl flex-col gap-4">
      <header>
        <h1 class="text-xl font-semibold">Members</h1>
        <p class="text-muted-foreground text-sm" aria-live="polite">{{ shown().length }} of {{ all().length }} people in the Acme workspace.</p>
      </header>
      <iv-filters [fields]="fields" [value]="rules()" (valueChange)="filter($event)" aria-label="Filter members" />
      <iv-table class="rounded-lg border">
        <caption class="sr-only">Workspace members</caption>
        <thead ivTableHeader>
          <tr ivTableRow>
            <th ivTableHead class="w-10"><iv-data-table-select-all [selection]="table.selection" /></th>
            <th ivDataTableSort="name" [sort]="table.sort">Name</th>
            <th ivDataTableSort="role" [sort]="table.sort" class="hidden @lg:table-cell">Role</th>
            <th ivTableHead>Status</th>
            <th ivDataTableSort="deploys" [sort]="table.sort" class="hidden text-right @2xl:table-cell">Deploys, 30 days</th>
            <th ivDataTableSort="lastActive" [sort]="table.sort" class="hidden @3xl:table-cell">Last active</th>
          </tr>
        </thead>
        <tbody ivDataTableBody [rows]="table.rows()" [colspan]="6">
          <span ivDataTableEmpty>No member matches these filters.</span>
          @for (m of table.rows(); track m.id) {
            <tr ivTableRow [ivDataTableRow]="m.id" [selection]="table.selection">
              <td ivTableCell>
                <iv-data-table-row-select [selection]="table.selection" [rowId]="m.id" [aria-label]="'Select ' + m.name" />
              </td>
              <td ivTableCell class="w-full max-w-0">
                <div class="flex items-center gap-2">
                  <iv-avatar size="sm" class="hidden @sm:flex" aria-hidden="true">
                    <iv-avatar-fallback>{{ initials(m.name) }}</iv-avatar-fallback>
                  </iv-avatar>
                  <div class="min-w-0">
                    <p class="truncate font-medium">{{ m.name }}</p>
                    <p class="text-muted-foreground truncate text-xs">{{ m.email }}</p>
                  </div>
                </div>
              </td>
              <td ivTableCell class="hidden @lg:table-cell">{{ m.role }}</td>
              <td ivTableCell>
                <iv-badge [variant]="m.status === 'Active' ? 'secondary' : m.status === 'Suspended' ? 'destructive' : 'outline'">{{ m.status }}</iv-badge>
              </td>
              <td ivTableCell class="hidden text-right tabular-nums @2xl:table-cell">{{ m.deploys }}</td>
              <td ivTableCell class="hidden @3xl:table-cell">{{ m.lastActive ? (m.lastActive | date: 'MMM d') : 'Never' }}</td>
            </tr>
          }
        </tbody>
      </iv-table>
      <iv-data-table-pagination [pagination]="table.pagination" />
      <p #result role="status" tabindex="-1" class="text-muted-foreground text-sm">{{ done() }}</p>
      <iv-action-bar [count]="table.selection.selected().size" (cleared)="table.selection.clear()">
        <button ivButton variant="outline" size="sm" type="button" (click)="setStatus('Suspended')">Suspend</button>
        <button ivButton variant="outline" size="sm" type="button" (click)="setStatus('Active')">Reactivate</button>
      </iv-action-bar>
    </div>
  `,
})
export class Users01 {
  protected readonly fields = FIELDS
  protected readonly all = signal(members)
  protected readonly rules = signal<IvFilterRule[]>([])
  protected readonly done = signal('')
  protected readonly shown = computed(() => ivApplyFilters(this.all(), this.rules(), (m, field) => m[field as keyof Member]))
  protected readonly table = ivDataTable({ data: this.shown, columns: COLUMNS, getRowId: (m) => m.id })

  private readonly result = viewChild.required<ElementRef<HTMLElement>>('result')

  protected initials(name: string): string {
    return name.split(' ').map((part) => part[0]).join('')
  }

  protected filter(rules: IvFilterRule[]): void {
    this.rules.set(rules)
    // An action must not reach rows the filter hides.
    this.table.selection.clear()
    this.table.pagination.setPage(0)
  }

  /** The owner cannot be suspended, and an invite stays an invite until it is accepted. */
  protected setStatus(status: 'Active' | 'Suspended'): void {
    const picked = this.table.selection.selected()
    let changed = 0
    this.all.update((all) =>
      all.map((m) => {
        if (!picked.has(m.id) || m.role === 'Owner' || m.status === 'Invited' || m.status === status) return m
        changed++
        return { ...m, status }
      }),
    )
    this.done.set(`${changed} of ${picked.size} changed to ${status.toLowerCase()}.`)
    this.table.selection.clear()
    // The action bar is gone: keep focus on the line that says what happened.
    this.result().nativeElement.focus()
  }
}

import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IV_DATA_TABLE_IMPORTS, IvColumnDef, ivColumnSizing, ivSort, ivVirtualRows } from '@inlaylab/ivorie/data-table';

interface Run {
  id: string;
  pipeline: string;
  branch: string;
  author: string;
  seconds: number;
  status: string;
}

const PIPELINES = ['Build and test', 'Deploy preview', 'Nightly audit', 'Release'];
const BRANCHES = ['main', 'feat/search', 'fix/login-redirect', 'chore/upgrade'];
const AUTHORS = ['Priya Shah', 'Tomas Berg', 'Amara Okafor', 'Kenji Mori'];

const RUNS: Run[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: `run-${10_000 - i}`,
  pipeline: PIPELINES[i % 4],
  branch: BRANCHES[(i * 3) % 4],
  author: AUTHORS[(i * 7) % 4],
  seconds: 40 + ((i * 53) % 600),
  status: i % 11 ? 'Passed' : 'Failed',
}));

const COLUMNS: IvColumnDef<Run>[] = [
  { id: 'id', header: 'Run', accessor: (r) => r.id, width: 120, pinned: 'left' },
  { id: 'pipeline', header: 'Pipeline', accessor: (r) => r.pipeline, width: 200, minWidth: 120 },
  { id: 'branch', header: 'Branch', accessor: (r) => r.branch, width: 220 },
  { id: 'author', header: 'Author', accessor: (r) => r.author, width: 180 },
  { id: 'seconds', header: 'Seconds', accessor: (r) => r.seconds, width: 130 },
  { id: 'status', header: 'Status', accessor: (r) => r.status, width: 110, pinned: 'right' },
];

/** 10,000 rows: only the rows in view are in the page. Run and Status stay at the edges; drag a column edge to resize. */
@Component({
  selector: 'demo-data-table-virtual',
  imports: [IV_DATA_TABLE_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="w-full max-w-2xl overflow-hidden rounded-lg border">
      <iv-table ivDataTableVirtual [virtual]="virtual" [ivDataTableSizing]="sizing" role="region" aria-label="Pipeline runs">
        <thead ivTableHeader ivDataTableStickyHeader>
          <tr ivTableRow>
            @for (c of sizing.columns(); track c.id) {
              <th [ivDataTableSort]="c.id" [sort]="sort" [ivDataTableColumn]="c.id" [sizing]="sizing">
                {{ c.header }}
                <span [ivDataTableResize]="c.id" [sizing]="sizing"></span>
              </th>
            }
          </tr>
        </thead>
        <tbody ivTableBody>
          <tr [ivDataTableSpacer]="virtual.before()"></tr>
          @for (run of virtual.rows(); track run.id) {
            <tr ivTableRow [ivDataTableVirtualRow]="$index" [virtual]="virtual">
              @for (c of sizing.columns(); track c.id) {
                <td ivTableCell [ivDataTableColumn]="c.id" [sizing]="sizing">{{ c.accessor!(run) }}</td>
              }
            </tr>
          }
          <tr [ivDataTableSpacer]="virtual.after()"></tr>
        </tbody>
      </iv-table>
    </div>
  `,
})
export default class DataTableVirtualDemo {
  protected readonly sort = ivSort(signal(RUNS), { columns: COLUMNS });
  protected readonly virtual = ivVirtualRows(this.sort.rows, { rowHeight: 40 });
  protected readonly sizing = ivColumnSizing(signal(COLUMNS));
}

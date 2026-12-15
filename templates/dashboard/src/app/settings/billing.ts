import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { IvMeter } from '@inlaylab/ivorie/meter';
import { IV_TABLE_IMPORTS } from '@inlaylab/ivorie/table';
import { DashboardApi } from '../api';

@Component({
  selector: 'app-billing',
  imports: [DatePipe, DecimalPipe, IvMeter, IV_TABLE_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-10' },
  template: `
    <section aria-labelledby="plan">
      <h2 id="plan" class="font-medium">{{ api.plan().name }} plan</h2>
      <p class="text-muted-foreground mt-1 text-sm">{{ api.plan().price }}</p>
      <iv-meter class="mt-4 max-w-md" aria-label="Build minutes used" [value]="api.plan().minutes" [max]="api.plan().minutesIncluded" />
      <p class="mt-2 text-sm">{{ api.plan().minutes | number }} of {{ api.plan().minutesIncluded | number }} build minutes used this month</p>
    </section>
    <section aria-labelledby="invoices">
      <h2 id="invoices" class="font-medium">Invoices</h2>
      <iv-table class="mt-4 rounded-lg border">
        <caption class="sr-only">Invoices</caption>
        <thead ivTableHeader>
          <tr ivTableRow>
            <th ivTableHead>Number</th>
            <th ivTableHead>Date</th>
            <th ivTableHead class="text-right">Amount</th>
          </tr>
        </thead>
        <tbody ivTableBody>
          @for (invoice of api.invoices(); track invoice.id) {
            <tr ivTableRow>
              <td ivTableCell>{{ invoice.id }}</td>
              <td ivTableCell>{{ invoice.date | date: 'd MMM y' }}</td>
              <td ivTableCell class="text-right tabular-nums">{{ invoice.amount }}</td>
            </tr>
          }
        </tbody>
      </iv-table>
    </section>
  `,
})
export default class Billing {
  protected readonly api = inject(DashboardApi);
}

import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IV_CHART_IMPORTS, IvChartConfig } from '@inlaylab/ivorie/chart';

@Component({
  selector: 'app-revenue-chart',
  imports: [IV_CHART_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <iv-chart [config]="config" class="aspect-auto h-64 w-full">
      <svg ivBarChart [data]="months()">
        <g ivCartesianGrid [vertical]="false" />
        <g ivXAxis dataKey="month" [tickLine]="false" [axisLine]="false" [tickMargin]="8" />
        <g ivYAxis [tickLine]="false" [axisLine]="false" [tickMargin]="8" [width]="44" [tickFormatter]="thousands" />
        <g ivBar dataKey="revenue" [radius]="4" />
      </svg>
      <iv-chart-tooltip />
    </iv-chart>
  `,
})
export class RevenueChart {
  readonly months = input.required<{ month: string; revenue: number }[]>();

  protected readonly config: IvChartConfig = { revenue: { label: 'Revenue, $', color: 'var(--chart-series-1)' } };
  protected readonly thousands = (value: string | number) => `$${Number(value) / 1000}k`;
}

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IV_CHART_IMPORTS, IvChartConfig } from '@inlaylab/ivorie/chart';

@Component({
  selector: 'demo-chart-bar-line',
  imports: [IV_CARD_IMPORTS, IV_CHART_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-card class="w-full max-w-md">
      <iv-card-header>
        <iv-card-title>Revenue and growth</iv-card-title>
        <iv-card-description>Revenue on the left, monthly growth on the right</iv-card-description>
      </iv-card-header>
      <iv-card-content>
        <iv-chart [config]="config">
          <svg ivBarChart [data]="data">
            <g ivCartesianGrid [vertical]="false" />
            <g ivXAxis dataKey="month" [tickLine]="false" [axisLine]="false" />
            <g ivYAxis [width]="40" [tickLine]="false" [axisLine]="false" [tickFormatter]="thousands" />
            <g
              ivYAxis
              yAxisId="rate"
              orientation="right"
              [width]="36"
              [tickLine]="false"
              [axisLine]="false"
              [tickFormatter]="percent"
            />
            <g ivBar dataKey="revenue" [radius]="4" />
            <g ivLine dataKey="growth" yAxisId="rate" curve="monotone" />
          </svg>
          <iv-chart-tooltip />
          <iv-chart-legend />
        </iv-chart>
      </iv-card-content>
    </iv-card>
  `,
})
export default class ChartBarLine {
  protected readonly data = [
    { month: 'Jan', revenue: 42000, growth: 3.1 },
    { month: 'Feb', revenue: 45200, growth: 7.6 },
    { month: 'Mar', revenue: 44100, growth: -2.4 },
    { month: 'Apr', revenue: 49800, growth: 12.9 },
    { month: 'May', revenue: 53300, growth: 7 },
    { month: 'Jun', revenue: 58900, growth: 10.5 },
  ];

  protected readonly config: IvChartConfig = {
    revenue: { label: 'Revenue (USD)', color: 'var(--chart-series-1)' },
    growth: { label: 'Growth (%)', color: 'var(--chart-series-2)' },
  };

  protected readonly thousands = (value: number) => `${value / 1000}k`;
  protected readonly percent = (value: number) => `${value}%`;
}

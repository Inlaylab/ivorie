import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IV_CHART_IMPORTS, IvChartConfig } from '@inlaylab/ivorie/chart';

@Component({
  selector: 'demo-chart-scatter-bubble',
  imports: [IV_CARD_IMPORTS, IV_CHART_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-card class="w-full max-w-md">
      <iv-card-header>
        <iv-card-title>Latency against cost</iv-card-title>
        <iv-card-description>A larger bubble means a longer context window</iv-card-description>
      </iv-card-header>
      <iv-card-content>
        <iv-chart [config]="config" class="aspect-4/3">
          <svg ivScatterChart xKey="cost" yKey="latency" sizeKey="context" nameKey="model">
            <g ivCartesianGrid />
            <g ivXAxis type="number" [tickLine]="false" [axisLine]="false" [tickFormatter]="dollars" />
            <g ivYAxis [tickLine]="false" [axisLine]="false" [tickFormatter]="ms" />
            <g ivScatter dataKey="hosted" [data]="hosted" />
            <g ivScatter dataKey="open" [data]="open" />
          </svg>
          <iv-chart-tooltip />
          <iv-chart-legend />
        </iv-chart>
      </iv-card-content>
    </iv-card>
  `,
})
export default class ChartScatterBubble {
  protected readonly hosted = [
    { model: 'Atlas Large', cost: 15, latency: 1400, context: 200 },
    { model: 'Atlas Medium', cost: 6, latency: 820, context: 200 },
    { model: 'Atlas Small', cost: 1.2, latency: 390, context: 128 },
  ];

  protected readonly open = [
    { model: 'Harbor 70B', cost: 3.5, latency: 1100, context: 128 },
    { model: 'Harbor 8B', cost: 0.6, latency: 520, context: 32 },
  ];

  protected readonly config: IvChartConfig = {
    hosted: { label: 'Hosted', color: 'var(--chart-series-1)' },
    open: { label: 'Open weights', color: 'var(--chart-series-2)' },
    cost: { label: 'USD per 1M tokens' },
    latency: { label: 'p95 latency (ms)' },
    context: { label: 'Context (k tokens)' },
  };

  protected readonly dollars = (value: number) => `$${value}`;
  protected readonly ms = (value: number) => `${value} ms`;
}

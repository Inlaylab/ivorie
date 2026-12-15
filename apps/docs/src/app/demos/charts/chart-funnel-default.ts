import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IV_CHART_IMPORTS, IvChartConfig } from '@inlaylab/ivorie/chart';

@Component({
  selector: 'demo-chart-funnel-default',
  imports: [IV_CARD_IMPORTS, IV_CHART_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-card class="w-full max-w-md">
      <iv-card-header>
        <iv-card-title>Sign-up funnel</iv-card-title>
        <iv-card-description>Last 30 days</iv-card-description>
      </iv-card-header>
      <iv-card-content>
        <iv-chart [config]="config" class="aspect-4/3">
          <svg ivFunnelChart [data]="data" dataKey="people" nameKey="step"></svg>
          <iv-chart-tooltip />
        </iv-chart>
      </iv-card-content>
    </iv-card>
  `,
})
export default class ChartFunnelDefault {
  protected readonly data = [
    { step: 'Visited', people: 8400 },
    { step: 'Signed up', people: 2310 },
    { step: 'New project', people: 1480 },
    { step: 'Invited team', people: 610 },
    { step: 'Paid', people: 244 },
  ];

  protected readonly config: IvChartConfig = {
    people: { label: 'People', color: 'var(--chart-series-1)' },
  };
}

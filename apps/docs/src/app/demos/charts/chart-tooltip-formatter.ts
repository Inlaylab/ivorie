import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IV_CHART_IMPORTS, IvChartConfig } from '@inlaylab/ivorie/chart';

@Component({
  selector: 'demo-chart-tooltip-formatter',
  imports: [IV_CARD_IMPORTS, IV_CHART_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-card class="w-full max-w-md">
      <iv-card-header>
        <iv-card-title>Tooltip - Formatter</iv-card-title>
        <iv-card-description>Tooltip with custom formatter .</iv-card-description>
      </iv-card-header>
      <iv-card-content>
        <iv-chart [config]="config">
          <svg ivBarChart [data]="data">
            <g
              ivXAxis
              dataKey="date"
              [tickLine]="false"
              [tickMargin]="10"
              [axisLine]="false"
              [tickFormatter]="weekday"
            />
            <g ivBar dataKey="running" stackId="a" [radius]="[0, 0, 4, 4]" />
            <g ivBar dataKey="swimming" stackId="a" [radius]="[4, 4, 0, 0]" />
          </svg>
          <iv-chart-tooltip hideLabel [cursor]="false" [defaultIndex]="1">
            <ng-template ivChartTooltipItem let-item let-label="label">
              <div class="flex min-w-[130px] items-center text-xs text-muted-foreground">
                {{ label }}
                <div
                  class="ml-auto flex items-baseline gap-0.5 font-mono font-medium text-foreground tabular-nums"
                >
                  {{ item.value }}
                  <span class="font-normal text-muted-foreground">kcal</span>
                </div>
              </div>
            </ng-template>
          </iv-chart-tooltip>
        </iv-chart>
      </iv-card-content>
    </iv-card>
  `,
})
export default class ChartTooltipFormatter {
  protected readonly data = [
    { date: '2024-07-15', running: 450, swimming: 300 },
    { date: '2024-07-16', running: 380, swimming: 420 },
    { date: '2024-07-17', running: 520, swimming: 120 },
    { date: '2024-07-18', running: 140, swimming: 550 },
    { date: '2024-07-19', running: 600, swimming: 350 },
    { date: '2024-07-20', running: 480, swimming: 400 },
  ];

  protected readonly config: IvChartConfig = {
    running: { label: 'Running', color: 'var(--chart-series-1)' },
    swimming: { label: 'Swimming', color: 'var(--chart-series-2)' },
  };

  /** Dates are UTC days: format them in UTC, so server and browser agree. */
  protected readonly weekday = (value: string) =>
    new Date(value).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}

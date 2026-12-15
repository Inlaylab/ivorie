import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideTrendingUp } from '@ng-icons/lucide';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IV_CHART_IMPORTS, IvChartConfig } from '@inlaylab/ivorie/chart';

@Component({
  selector: 'demo-chart-pie-label-custom',
  imports: [IV_CARD_IMPORTS, IV_CHART_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-card class="w-full max-w-md flex flex-col">
      <iv-card-header class="items-center pb-0">
        <iv-card-title>Pie Chart - Custom Label</iv-card-title>
        <iv-card-description>January - June 2024</iv-card-description>
      </iv-card-header>
      <iv-card-content class="flex-1 pb-0">
        <iv-chart [config]="config" class="mx-auto aspect-square max-h-[250px] px-0">
          <svg ivPieChart>
            <g
              ivPie
              [data]="data"
              dataKey="visitors"
              [labelLine]="false"
              [label]="label"
              nameKey="browser"
            >
              <ng-template #label let-l>
                <svg:text
                  [attr.x]="l.x"
                  [attr.y]="l.y"
                  [attr.text-anchor]="l.textAnchor"
                  [attr.dominant-baseline]="l.dominantBaseline"
                  fill="var(--foreground)"
                >
                  {{ l.value }}
                </svg:text>
              </ng-template>
            </g>
          </svg>
          <iv-chart-tooltip nameKey="visitors" hideLabel />
        </iv-chart>
      </iv-card-content>
      <iv-card-footer class="flex-col gap-2 text-sm">
        <div class="flex items-center gap-2 leading-none font-medium">
          Trending up by 5.2% this month <ng-icon [svg]="trendingUp" size="16" />
        </div>
        <div class="text-muted-foreground leading-none">
          Showing total visitors for the last 6 months
        </div>
      </iv-card-footer>
    </iv-card>
  `,
})
export default class ChartPieLabelCustom {
  protected readonly data = [
    { browser: 'chrome', visitors: 275, fill: 'var(--color-chrome)' },
    { browser: 'safari', visitors: 200, fill: 'var(--color-safari)' },
    { browser: 'firefox', visitors: 187, fill: 'var(--color-firefox)' },
    { browser: 'edge', visitors: 173, fill: 'var(--color-edge)' },
    { browser: 'other', visitors: 90, fill: 'var(--color-other)' },
  ];

  protected readonly config: IvChartConfig = {
    visitors: { label: 'Visitors' },
    chrome: { label: 'Chrome', color: 'var(--chart-series-1)' },
    safari: { label: 'Safari', color: 'var(--chart-series-2)' },
    firefox: { label: 'Firefox', color: 'var(--chart-series-3)' },
    edge: { label: 'Edge', color: 'var(--chart-series-4)' },
    other: { label: 'Other', color: 'var(--chart-series-5)' },
  };

  protected readonly trendingUp = lucideTrendingUp;
}

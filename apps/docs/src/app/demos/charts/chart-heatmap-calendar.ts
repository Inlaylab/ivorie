import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IV_CHART_IMPORTS, IvHeatmapDay } from '@inlaylab/ivorie/chart';

// 26 weeks of builds, made from the index so the server and the browser draw the same grid.
const DAYS: IvHeatmapDay[] = Array.from({ length: 182 }, (_, i) => ({
  date: new Date(2026, 0, 4 + i),
  value: i % 7 === 0 || i % 7 === 6 ? (i % 5 === 0 ? 2 : 0) : (i * 7) % 13,
}));

@Component({
  selector: 'demo-chart-heatmap-calendar',
  imports: [IV_CARD_IMPORTS, IV_CHART_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-card class="w-fit max-w-full">
      <iv-card-header>
        <iv-card-title>Builds per day</iv-card-title>
        <iv-card-description>January 4 to July 4, 2026</iv-card-description>
      </iv-card-header>
      <iv-card-content class="min-w-0">
        <iv-heatmap aria-label="Builds per day" [data]="days" [formatter]="builds" />
      </iv-card-content>
    </iv-card>
  `,
})
export default class ChartHeatmapCalendar {
  protected readonly days = DAYS;
  protected readonly builds = (n: number) => (n === 1 ? '1 build' : `${n} builds`);
}

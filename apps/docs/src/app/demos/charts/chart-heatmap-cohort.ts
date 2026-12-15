import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IV_CHART_IMPORTS, IvHeatmapRow } from '@inlaylab/ivorie/chart';

@Component({
  selector: 'demo-chart-heatmap-cohort',
  imports: [IV_CARD_IMPORTS, IV_CHART_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-card class="w-fit max-w-full">
      <iv-card-header>
        <iv-card-title>Team retention</iv-card-title>
        <iv-card-description>Teams still running builds, by the month they signed up</iv-card-description>
      </iv-card-header>
      <iv-card-content class="min-w-0">
        <iv-heatmap mode="cohort" aria-label="Team retention" max="100" [rows]="rows" [columns]="columns" [formatter]="percent" />
      </iv-card-content>
    </iv-card>
  `,
})
export default class ChartHeatmapCohort {
  protected readonly columns = ['Month 0', 'Month 1', 'Month 2', 'Month 3', 'Month 4'];
  protected readonly rows: IvHeatmapRow[] = [
    { label: 'January', values: [100, 74, 61, 55, 52] },
    { label: 'February', values: [100, 70, 58, 49] },
    { label: 'March', values: [100, 78, 66] },
    { label: 'April', values: [100, 81] },
    { label: 'May', values: [100] },
  ];
  protected readonly percent = (n: number) => `${n}%`;
}

import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_CHART_IMPORTS, IvChartConfig } from '@inlaylab/ivorie/chart'
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select'
import { IV_STAT_IMPORTS } from '@inlaylab/ivorie/stat'
import { cohorts, funnelSteps } from './data'

export const meta = {
  title: 'Retention 01',
  description: 'Retention analytics: a cohort heatmap and a sign-up funnel that follow one period picker.',
  category: 'data',
  tags: ['analytics', 'heatmap', 'funnel'],
}

const count = (n: number) => n.toLocaleString('en-US')

/** The page. Replace `cohorts` in data.ts with yours. */
@Component({
  selector: 'app-retention-01',
  imports: [IV_CARD_IMPORTS, IV_CHART_IMPORTS, IV_NATIVE_SELECT_IMPORTS, IV_STAT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container/main block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-6xl flex-col gap-4">
      <header class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl font-semibold">Retention</h1>
          <p class="text-muted-foreground text-sm">Teams that signed up in the last {{ period() }} months.</p>
        </div>
        <iv-native-select>
          <select ivNativeSelect aria-label="Period" class="pointer-coarse:h-11" (change)="period.set(+$any($event.target).value)">
            <option value="3">Last 3 months</option>
            <option value="6" selected>Last 6 months</option>
            <option value="12">Last 12 months</option>
          </select>
        </iv-native-select>
      </header>

      <div class="grid grid-cols-1 gap-4 @2xl/main:grid-cols-3">
        <iv-stat>
          <iv-stat-label>Sign-ups</iv-stat-label>
          <iv-stat-value class="tabular-nums" data-testid="signups">{{ totals()[0].teams }}</iv-stat-value>
          <iv-stat-description>Teams</iv-stat-description>
        </iv-stat>
        <iv-stat>
          <iv-stat-label>Month 1 retention</iv-stat-label>
          <iv-stat-value class="tabular-nums">{{ monthOne() }}%</iv-stat-value>
          <iv-stat-description>Still deploying a month later</iv-stat-description>
        </iv-stat>
        <iv-stat>
          <iv-stat-label>Paid</iv-stat-label>
          <iv-stat-value class="tabular-nums">{{ paid() }}%</iv-stat-value>
          <iv-stat-description>Of sign-ups</iv-stat-description>
        </iv-stat>
      </div>

      <iv-card class="min-w-0">
        <iv-card-header>
          <iv-card-title><h2>Cohorts</h2></iv-card-title>
          <iv-card-description>Percent of teams still deploying, by the month they signed up.</iv-card-description>
        </iv-card-header>
        <iv-card-content class="min-w-0">
          <iv-heatmap mode="cohort" aria-label="Retention by cohort" max="100" [rows]="rows()" [columns]="columns()" [formatter]="percent" />
        </iv-card-content>
      </iv-card>

      <iv-card class="min-w-0">
        <iv-card-header>
          <iv-card-title><h2>From sign-up to paid</h2></iv-card-title>
          <iv-card-description>Each step as a share of the one before.</iv-card-description>
        </iv-card-header>
        <iv-card-content>
          <iv-chart [config]="config" class="mx-auto aspect-auto h-72 w-full max-w-2xl">
            <svg ivFunnelChart data-testid="funnel" [data]="totals()" dataKey="count" nameKey="step" [labelWidth]="96" shareLabel="of previous"></svg>
            <iv-chart-tooltip />
          </iv-chart>
        </iv-card-content>
      </iv-card>
    </div>
  `,
})
export class Retention01 {
  protected readonly period = signal(6)
  protected readonly config: IvChartConfig = { count: { label: 'Teams', color: 'var(--chart-series-1)' } }
  protected readonly percent = (n: number) => `${n}%`

  private readonly shown = computed(() => cohorts.slice(-this.period()))
  protected readonly rows = computed(() => this.shown().map((c) => ({ label: c.label, values: c.retention })))
  protected readonly columns = computed(() => Array.from({ length: this.period() }, (_, i) => `Month ${i}`))

  protected readonly totals = computed(() =>
    funnelSteps.map((step, i) => {
      const value = this.shown().reduce((sum, c) => sum + [c.size, ...c.funnel][i], 0)
      return { step, count: value, teams: count(value) }
    }),
  )

  /** Weighted by cohort size; the newest cohort has no second month yet. */
  protected readonly monthOne = computed(() => {
    const old = this.shown().filter((c) => c.retention.length > 1)
    return Math.round(old.reduce((sum, c) => sum + c.retention[1] * c.size, 0) / old.reduce((sum, c) => sum + c.size, 0))
  })

  protected readonly paid = computed(() => ((this.totals()[4].count / this.totals()[0].count) * 100).toFixed(1))
}

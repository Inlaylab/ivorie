import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_CHART_IMPORTS, IvChartConfig } from '@inlaylab/ivorie/chart'
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select'
import { IV_STAT_IMPORTS } from '@inlaylab/ivorie/stat'
import { IV_TABLE_IMPORTS } from '@inlaylab/ivorie/table'
import { cost, models, usage, Usage } from './data'

export const meta = {
  title: 'AI cost 01',
  description: 'AI usage and cost by model and day: totals, spend and requests on two axes, latency against cost, and a table per model.',
  category: 'ai',
  tags: ['usage', 'cost', 'chart'],
}

const USD = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const COUNT = new Intl.NumberFormat('en-US')
const SHORT = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

const sum = (rows: Usage[], of: (row: Usage) => number) => rows.reduce((total, row) => total + of(row), 0)
const per1k = (rows: Usage[]) => (sum(rows, cost) / (sum(rows, (r) => r.requests) || 1)) * 1000

/** The page. Replace `usage` in data.ts with your rows. */
@Component({
  selector: 'app-ai-cost-01',
  imports: [IV_CARD_IMPORTS, IV_CHART_IMPORTS, IV_NATIVE_SELECT_IMPORTS, IV_STAT_IMPORTS, IV_TABLE_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container/main block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-6xl flex-col gap-4">
      <header class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl font-semibold">AI usage and cost</h1>
          <p class="text-muted-foreground text-sm">Acme API, last {{ range() }} days.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <iv-native-select>
            <select ivNativeSelect aria-label="Model" class="pointer-coarse:h-11" (change)="model.set($any($event.target).value)">
              <option value="all">All models</option>
              @for (m of models; track m.id) {
                <option [value]="m.id">{{ m.name }}</option>
              }
            </select>
          </iv-native-select>
          <iv-native-select>
            <select ivNativeSelect aria-label="Range" class="pointer-coarse:h-11" (change)="range.set(+$any($event.target).value)">
              <option value="14" selected>Last 14 days</option>
              <option value="7">Last 7 days</option>
            </select>
          </iv-native-select>
        </div>
      </header>

      <div class="grid grid-cols-1 gap-4 @md/main:grid-cols-2 @4xl/main:grid-cols-4">
        @for (s of stats(); track s.label) {
          <iv-stat>
            <iv-stat-label>{{ s.label }}</iv-stat-label>
            <iv-stat-value class="tabular-nums" [attr.data-testid]="s.id">{{ s.value }}</iv-stat-value>
            <iv-stat-description>{{ s.note }}</iv-stat-description>
          </iv-stat>
        }
      </div>

      <div class="grid grid-cols-1 gap-4 @4xl/main:grid-cols-2">
        <iv-card class="min-w-0">
          <iv-card-header>
            <iv-card-title><h2>Spend and requests by day</h2></iv-card-title>
            <iv-card-description>Bars are spend, on the left. The line is requests, on the right.</iv-card-description>
          </iv-card-header>
          <iv-card-content data-testid="by-day">
            <iv-chart [config]="dayConfig" class="aspect-auto h-64 w-full">
              <svg ivBarChart [data]="days()">
                <g ivCartesianGrid [vertical]="false" />
                <g ivXAxis dataKey="date" [tickLine]="false" [axisLine]="false" [minTickGap]="16" [tickFormatter]="day" />
                <g ivYAxis [width]="40" [tickLine]="false" [axisLine]="false" [tickFormatter]="dollars" />
                <g ivYAxis yAxisId="requests" orientation="right" [width]="40" [tickLine]="false" [axisLine]="false" [tickFormatter]="short" />
                <g ivBar dataKey="spend" [radius]="4" />
                <g ivLine dataKey="requests" yAxisId="requests" curve="monotone" />
              </svg>
              <iv-chart-tooltip [labelFormatter]="day" />
              <iv-chart-legend />
            </iv-chart>
          </iv-card-content>
        </iv-card>

        <iv-card class="min-w-0">
          <iv-card-header>
            <iv-card-title><h2>Latency against cost</h2></iv-card-title>
            <iv-card-description>One point per model per day.</iv-card-description>
          </iv-card-header>
          <iv-card-content>
            <iv-chart [config]="pointConfig" class="aspect-auto h-64 w-full">
              <svg ivScatterChart xKey="cost" yKey="latency" nameKey="name">
                <g ivCartesianGrid />
                <g ivXAxis type="number" [tickLine]="false" [axisLine]="false" [tickFormatter]="dollars" />
                <g ivYAxis [width]="48" [tickLine]="false" [axisLine]="false" [tickFormatter]="short" />
                @for (series of points(); track series.id) {
                  <g ivScatter [dataKey]="series.id" [data]="series.rows" />
                }
              </svg>
              <iv-chart-tooltip />
              <iv-chart-legend />
            </iv-chart>
          </iv-card-content>
        </iv-card>
      </div>

      <iv-card class="min-w-0">
        <iv-card-header>
          <iv-card-title><h2>By model</h2></iv-card-title>
        </iv-card-header>
        <iv-card-content>
          <iv-table>
            <thead ivTableHeader>
              <tr ivTableRow>
                <th ivTableHead>Model</th>
                <th ivTableHead class="text-right">Requests</th>
                <th ivTableHead class="text-right">Input tokens</th>
                <th ivTableHead class="text-right">Output tokens</th>
                <th ivTableHead class="text-right">p95</th>
                <th ivTableHead class="text-right">Cost</th>
              </tr>
            </thead>
            <tbody ivTableBody>
              @for (row of table(); track row.id) {
                <tr ivTableRow>
                  <td ivTableCell class="font-medium">{{ row.name }}</td>
                  <td ivTableCell class="text-right tabular-nums">{{ row.requests }}</td>
                  <td ivTableCell class="text-right tabular-nums">{{ row.input }}</td>
                  <td ivTableCell class="text-right tabular-nums">{{ row.output }}</td>
                  <td ivTableCell class="text-right tabular-nums">{{ row.p95 }}</td>
                  <td ivTableCell class="text-right tabular-nums">{{ row.cost }}</td>
                </tr>
              }
            </tbody>
          </iv-table>
        </iv-card-content>
      </iv-card>
    </div>
  `,
})
export class AiCost01 {
  protected readonly models = models
  protected readonly model = signal('all')
  protected readonly range = signal(14)

  protected readonly dayConfig: IvChartConfig = {
    spend: { label: 'Spend (USD)', color: 'var(--chart-series-1)' },
    requests: { label: 'Requests', color: 'var(--chart-series-2)' },
  }
  protected readonly pointConfig: IvChartConfig = {
    deep: { label: 'Deep', color: 'var(--chart-series-1)' },
    balanced: { label: 'Balanced', color: 'var(--chart-series-2)' },
    fast: { label: 'Fast', color: 'var(--chart-series-3)' },
    cost: { label: 'USD per 1,000 requests' },
    latency: { label: 'p95 latency (ms)' },
  }

  private readonly dates = computed(() => [...new Set(usage.map((u) => u.date))].slice(-this.range()))
  private readonly shown = computed(() => (this.model() === 'all' ? models : models.filter((m) => m.id === this.model())))
  private readonly rows = computed(() => {
    const dates = new Set(this.dates())
    const ids = new Set<string>(this.shown().map((m) => m.id))
    return usage.filter((u) => dates.has(u.date) && ids.has(u.model))
  })

  protected readonly stats = computed(() => {
    const rows = this.rows()
    const input = sum(rows, (r) => r.inputTokens)
    const output = sum(rows, (r) => r.outputTokens)
    const requests = sum(rows, (r) => r.requests)
    return [
      { id: 'spend', label: 'Spend', value: USD.format(sum(rows, cost)), note: `${USD.format(sum(rows, cost) / this.range())} a day` },
      { id: 'requests', label: 'Requests', value: COUNT.format(requests), note: `${COUNT.format(Math.round(requests / this.range()))} a day` },
      { id: 'tokens', label: 'Tokens', value: SHORT.format(input + output), note: `${SHORT.format(input)} in, ${SHORT.format(output)} out` },
      { id: 'per-1k', label: 'Cost per 1,000 requests', value: USD.format(per1k(rows)), note: 'Input and output' },
    ]
  })

  protected readonly days = computed(() =>
    this.dates().map((date) => {
      const rows = this.rows().filter((r) => r.date === date)
      return { date, spend: +sum(rows, cost).toFixed(2), requests: sum(rows, (r) => r.requests) }
    }),
  )

  protected readonly points = computed(() =>
    this.shown().map((m) => ({
      id: m.id,
      rows: this.rows()
        .filter((r) => r.model === m.id)
        .map((r) => ({ name: `${m.name}, ${this.day(r.date)}`, cost: +per1k([r]).toFixed(2), latency: r.p95 })),
    })),
  )

  protected readonly table = computed(() =>
    this.shown().map((m) => {
      const rows = this.rows().filter((r) => r.model === m.id)
      return {
        id: m.id,
        name: m.name,
        requests: COUNT.format(sum(rows, (r) => r.requests)),
        input: SHORT.format(sum(rows, (r) => r.inputTokens)),
        output: SHORT.format(sum(rows, (r) => r.outputTokens)),
        // The worst day: percentiles cannot be averaged.
        p95: `${COUNT.format(Math.max(0, ...rows.map((r) => r.p95)))} ms`,
        cost: USD.format(sum(rows, cost)),
      }
    }),
  )

  /** Format in UTC, so the server and the browser print the same day. */
  protected readonly day = (value: string) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
  protected readonly dollars = (value: number) => `$${value}`
  protected readonly short = (value: number) => SHORT.format(value)
}

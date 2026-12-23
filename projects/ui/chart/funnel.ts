import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  computed,
  inject,
  input,
  signal,
} from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'
import { IV_CHART_ROOT_CLASSES, IvChartHit, IvChartRoot, ivRange } from './interaction'
import type { IvLabelFormatter } from './label-list'
import { ivConfigEntry, ivNumber } from './scales'
import {
  IvChartActive,
  IvChartDatum,
  IvChartLegendItem,
  IvChartMargin,
  IvChartPayload,
  ivSeriesColor,
  ivSeriesLabel,
} from './types'

const MARGIN = 5
/** Room for the value and "99.9% of previous" at 12px. */
const VALUE_WIDTH = 104
const GAP = 2

/**
 * One step per row, as wide as its value: the name on the left, the value and its share of the
 * previous step on the right. A row with no number is left out.
 */
@Component({
  selector: 'svg[ivFunnelChart]',
  host: {
    'data-slot': 'chart-surface',
    role: 'img',
    '[attr.aria-label]': 'label()',
    '[attr.width]': 'chart.size().width',
    '[attr.height]': 'chart.size().height',
    '[attr.viewBox]': "'0 0 ' + chart.size().width + ' ' + chart.size().height",
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: IvChartRoot, useExisting: IvFunnelChart }],
  template: `
    @let p = plot();
    @for (step of steps(); track $index) {
      @let on = $index === chart.active()?.index;
      <svg:g data-slot="chart-funnel-step" [attr.data-active]="on ? '' : null">
        <svg:path class="motion-safe:animate-chart-fade" [attr.d]="step.d" [attr.fill]="step.fill"
          [attr.stroke]="on ? 'var(--foreground)' : null" stroke-width="2" />
        <svg:text class="fill-foreground" dy="0.355em" [attr.x]="p.x" [attr.y]="step.y">{{ step.name }}</svg:text>
        <svg:text class="fill-foreground font-medium tabular-nums" text-anchor="end"
          [attr.dy]="step.share ? '-0.2em' : '0.355em'" [attr.x]="p.x + p.width" [attr.y]="step.y">{{ step.text }}</svg:text>
        @if (step.share) {
          <svg:text class="fill-muted-foreground tabular-nums" text-anchor="end" dy="1.1em"
            [attr.x]="p.x + p.width" [attr.y]="step.y">{{ step.share }} {{ shareLabel() }}</svg:text>
        }
      </svg:g>
    }
  `,
})
export class IvFunnelChart extends IvChartRoot {
  /** The steps, first one on top. */
  readonly data = input.required<readonly IvChartDatum[]>()
  readonly dataKey = input.required<string>()
  readonly nameKey = input('name')
  /** Space for the step names. */
  readonly labelWidth = input(84)
  /** Text after the percent. */
  readonly shareLabel = input('of previous')
  readonly formatter = input<IvLabelFormatter>()
  readonly margin = input<IvChartMargin>({})
  readonly ariaLabel = input('', { alias: 'aria-label' })
  readonly class = input('')

  private readonly locale = inject(LOCALE_ID)
  protected override readonly arrows = signal('both' as const)

  protected readonly plot = computed(() => {
    const { width, height } = this.chart.size()
    const { top = MARGIN, right = MARGIN, bottom = MARGIN, left = MARGIN } = this.margin()
    const legend = this.chart.reserve()
    return {
      x: left,
      y: top + legend.top,
      width: Math.max(0, width - left - right),
      height: Math.max(0, height - top - bottom - legend.top - legend.bottom),
    }
  })

  protected readonly steps = computed(() => {
    const key = this.dataKey()
    const rows = this.data().flatMap((row) => {
      const value = ivNumber(row[key])
      return value === undefined ? [] : [{ row, value }]
    })
    const p = this.plot()
    const config = this.chart.config()
    const max = rows.reduce((a, r) => Math.max(a, r.value), 0)
    const space = Math.max(0, p.width - this.labelWidth() - VALUE_WIDTH)
    const center = p.x + this.labelWidth() + space / 2
    const height = p.height / Math.max(1, rows.length)
    const half = (value: number) => (max > 0 ? (Math.max(0, value) / max) * (space / 2) : 0)
    return rows.map(({ row, value }, i) => {
      const top = p.y + i * height
      const bottom = top + Math.max(0, height - GAP)
      const a = half(value)
      const b = half(rows[i + 1]?.value ?? value)
      const previous = rows[i - 1]?.value
      const name = String(row[this.nameKey()] ?? i + 1)
      return {
        row,
        value,
        name: ivConfigEntry(config, name)?.label ?? name,
        text: this.formatter()?.(value) ?? value.toLocaleString(this.locale),
        share:
          previous !== undefined && previous > 0
            ? (value / previous).toLocaleString(this.locale, {
                style: 'percent',
                maximumFractionDigits: 1,
              })
            : null,
        fill: typeof row['fill'] === 'string' ? row['fill'] : ivSeriesColor(key),
        d: `M${center - a},${top}L${center + a},${top}L${center + b},${bottom}L${center - b},${bottom}Z`,
        x: center,
        y: top + height / 2,
      }
    })
  })

  /** An image hides its text, so the label says every step. */
  protected readonly label = computed(() => {
    if (this.ariaLabel()) return this.ariaLabel()
    const steps = this.steps().map(
      (s) => `${s.name} ${s.text}` + (s.share ? ` (${s.share} ${this.shareLabel()})` : ''),
    )
    const title = steps.length
      ? steps.join(', ')
      : ivSeriesLabel(this.chart.config(), this.dataKey())
    return `Funnel chart: ${title}`
  })

  protected readonly classes = computed(() => cn(IV_CHART_ROOT_CLASSES, this.class()))

  protected override rows(): number[] {
    return ivRange(this.steps().length)
  }

  override rowCount(): number {
    return this.steps().length
  }

  protected override hit(x: number, y: number): IvChartHit | null {
    const p = this.plot()
    const n = this.steps().length
    if (!n || x < p.x || x > p.x + p.width || y < p.y || y >= p.y + p.height) return null
    return { index: Math.floor((y - p.y) / (p.height / n)) }
  }

  override anchor(active: IvChartActive): { x: number; y: number } {
    if (active.x !== undefined && active.y !== undefined) return { x: active.x, y: active.y }
    const step = this.steps()[active.index]
    return step ? { x: step.x, y: step.y } : { x: this.plot().x, y: this.plot().y }
  }

  override payload(active: IvChartActive): IvChartPayload[] {
    const step = this.steps()[active.index]
    if (!step) return []
    const { row, value, share, fill: color } = step
    const key = this.dataKey()
    const items: IvChartPayload[] = [{ key, name: key, value, color, row }]
    if (share) items.push({ key: 'share', name: this.shareLabel(), value: share, color, row })
    return items
  }

  override activeLabel(active: IvChartActive): unknown {
    return this.steps()[active.index]?.name
  }

  override legend(): IvChartLegendItem[] {
    const key = this.dataKey()
    return [{ key, name: key, color: ivSeriesColor(key) }]
  }
}

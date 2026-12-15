import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core'
import { scaleLinear } from 'd3-scale'
import { cn } from '@inlaylab/ivorie/core'
import { IV_CARTESIAN, IvAxisScale, IvCartesianChart } from './cartesian'
import { IvChartHit, IvChartRoot, ivRange } from './interaction'
import { ivNumber, ivValueDomain } from './scales'
import { IV_CHART, IvChartActive, IvChartDatum, IvChartPayload, ivSeriesColor } from './types'

const RADIUS = 5
const MIN_RADIUS = 2
const MAX_RADIUS = 18
/** Half of a 44px touch target. */
const HIT = 22

/**
 * Dots or bubbles at two numbers: `xKey` and `yKey` of each row, with one `g[ivScatter]` per series.
 * `sizeKey` makes bubbles whose area follows the value. Arrows walk the points from left to right.
 */
@Component({
  selector: 'svg[ivScatterChart]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: IV_CARTESIAN, useFactory: () => inject(IvScatterChart).context },
    { provide: IvChartRoot, useExisting: IvScatterChart },
  ],
  template: `
    <svg:rect data-slot="chart-overlay" fill="transparent"
      [attr.x]="plot().x" [attr.y]="plot().y" [attr.width]="plot().width" [attr.height]="plot().height" />
    <ng-content />
  `,
})
export class IvScatterChart extends IvCartesianChart {
  /** Rows of the series that bring none. */
  override readonly data = input<readonly IvChartDatum[]>([])
  readonly xKey = input.required<string>()
  readonly yKey = input.required<string>()
  /** A third number, drawn as the area of the point. */
  readonly sizeKey = input<string>()
  /** Row key that names a point in the tooltip. */
  readonly nameKey = input<string>()
  protected readonly name = 'Scatter'
  protected override readonly arrows = signal('both' as const)

  /** Rows with both numbers, series by series. */
  private readonly values = computed(() => {
    const xKey = this.xKey()
    const yKey = this.yKey()
    return this.context.series().flatMap((s) =>
      (s.rows?.() ?? this.data()).flatMap((row) => {
        const x = ivNumber(row[xKey])
        const y = ivNumber(row[yKey])
        const color = typeof row['fill'] === 'string' ? row['fill'] : s.color()
        return x === undefined || y === undefined ? [] : [{ key: s.key, color, row, x, y }]
      }),
    )
  })

  protected override extents(): Map<string, [number, number][]> {
    return new Map([['', this.values().map((v): [number, number] => [v.y, v.y])]])
  }

  protected override xScale(): IvAxisScale {
    const count = this.tickCountOf('x')
    const p = this.plot()
    const extents = this.values().map((v): [number, number] => [v.x, v.x])
    const scale = scaleLinear()
      .domain(ivValueDomain(extents, count))
      .range([p.x, p.x + p.width])
    return { scale, ticks: scale.ticks(count) }
  }

  /** The points in pixels, from left to right: the active index counts them. */
  readonly points = computed(() => {
    const x = this.context.x()!.scale
    const y = this.context.value()
    const sizeKey = this.sizeKey()
    const sizes = this.values().map((v) => (sizeKey ? (ivNumber(v.row[sizeKey]) ?? 0) : 0))
    const max = sizes.reduce((a, b) => Math.max(a, b), 0)
    return this.values()
      .map((v, i) => {
        const area = max > 0 ? Math.max(0, sizes[i]) / max : 0
        const r = sizeKey ? Math.max(MIN_RADIUS, MAX_RADIUS * Math.sqrt(area)) : RADIUS
        return { ...v, cx: x(v.x), cy: y(v.y), r }
      })
      .sort((a, b) => a.cx - b.cx || a.cy - b.cy)
  })

  protected override rows(): number[] {
    return ivRange(this.points().length)
  }

  override rowCount(): number {
    return this.points().length
  }

  protected override hit(x: number, y: number): IvChartHit | null {
    let hit: IvChartHit | null = null
    let nearest = Infinity
    this.points().forEach((p, index) => {
      const distance = Math.hypot(p.cx - x, p.cy - y)
      if (distance <= Math.max(p.r, HIT) && distance < nearest) {
        nearest = distance
        hit = { index }
      }
    })
    return hit
  }

  override anchor(active: IvChartActive): { x: number; y: number } {
    if (active.x !== undefined && active.y !== undefined) return { x: active.x, y: active.y }
    const p = this.points()[active.index]
    return p ? { x: p.cx, y: p.cy } : { x: this.plot().x, y: this.plot().y }
  }

  override payload(active: IvChartActive): IvChartPayload[] {
    const point = this.points()[active.index]
    if (!point) return []
    const { row, color } = point
    return [this.xKey(), this.yKey(), this.sizeKey()].flatMap((key) =>
      key && row[key] !== undefined && row[key] !== null
        ? [{ key, name: key, value: row[key], color, row }]
        : [],
    )
  }

  override activeLabel(active: IvChartActive): unknown {
    const point = this.points()[active.index]
    const key = this.nameKey()
    return point && (key ? point.row[key] : point.key)
  }
}

/** One series of a scatter chart. */
@Component({
  selector: 'g[ivScatter]',
  host: { 'data-slot': 'chart-scatter-series', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (p of points(); track p.index) {
      <svg:circle data-slot="chart-point" class="motion-safe:animate-chart-fade" fill-opacity="0.7"
        [attr.cx]="p.cx" [attr.cy]="p.cy" [attr.r]="p.r" [attr.fill]="p.color"
        [attr.stroke]="p.index === active() ? 'var(--foreground)' : p.color"
        [attr.stroke-width]="p.index === active() ? 2 : 1"
        [attr.data-active]="p.index === active() ? '' : null" />
    }
  `,
})
export class IvScatter {
  /** The series key in the config: its label and color. */
  readonly dataKey = input.required<string>()
  /** Rows of this series. Default: the chart's `data`. */
  readonly data = input<readonly IvChartDatum[]>()
  readonly fill = input<string>()
  readonly class = input('')

  private readonly root = inject(IvScatterChart)
  private readonly chart = inject(IV_CHART)
  private readonly color = computed(() => this.fill() ?? ivSeriesColor(this.dataKey()))

  constructor() {
    const ctx = inject(IV_CARTESIAN)
    const el = inject<ElementRef<Element>>(ElementRef).nativeElement
    effect((onCleanup) => {
      const key = this.dataKey()
      onCleanup(
        ctx.register({ key, kind: 'scatter', color: this.color, el, rows: this.data }),
      )
    })
  }

  protected readonly points = computed(() =>
    this.root
      .points()
      .map((p, index) => ({ ...p, index }))
      .filter((p) => p.key === this.dataKey()),
  )

  protected readonly active = computed(() => this.chart.active()?.index)
  protected readonly classes = computed(() => cn(this.class()))
}

import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IV_CHART_IMPORTS, IvChartConfig, IvChartDatum } from '@inlaylab/ivorie/chart'

const HOSTED: IvChartDatum[] = [
  { model: 'Large', cost: 15, latency: 900, tokens: 100 },
  { model: 'Small', cost: 1, latency: 300, tokens: 400 },
]
const OPEN: IvChartDatum[] = [
  { model: 'Open 8B', cost: 0.5, latency: 450, tokens: 25 },
  { model: 'No price', latency: 100, tokens: 1 },
]
const CONFIG: IvChartConfig = {
  hosted: { label: 'Hosted', color: 'var(--chart-1)' },
  open: { label: 'Open', color: 'var(--chart-2)' },
  cost: { label: 'Cost' },
  latency: { label: 'Latency' },
  tokens: { label: 'Tokens' },
}

@Component({
  imports: [IV_CHART_IMPORTS],
  template: `
    <iv-chart [config]="config">
      <svg ivScatterChart xKey="cost" yKey="latency" nameKey="model" [sizeKey]="sizeKey()">
        <g ivCartesianGrid />
        <g ivXAxis type="number" />
        <g ivYAxis />
        <g ivScatter dataKey="hosted" [data]="hosted" />
        <g ivScatter dataKey="open" [data]="open" />
      </svg>
      <iv-chart-tooltip />
      <iv-chart-legend />
    </iv-chart>
  `,
})
class Host {
  config = CONFIG
  hosted = HOSTED
  open = OPEN
  sizeKey = signal<string | undefined>('tokens')
}

async function render() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const svg = el.querySelector('svg')!
  const dots = () => Array.from(el.querySelectorAll<SVGCircleElement>('[data-slot="chart-point"]'))
  const press = async (key: string) => {
    svg.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
    await fixture.whenStable()
  }
  const text = (slot: string) => el.querySelector(`[data-slot="${slot}"]`)?.textContent?.trim() ?? ''
  return { fixture, el, svg, dots, press, text }
}

const num = (e: Element, name: string) => Number(e.getAttribute(name))

describe('Scatter chart', () => {
  it('draws a point per row with an x and a y, with the size mapped to area', async () => {
    const { dots } = await render()
    expect(dots().length).toBe(3)
    // Series in markup order, points from left to right.
    const [small, large, open] = dots()
    expect(num(large, 'cx')).toBeGreaterThan(num(small, 'cx'))
    expect(num(large, 'cy')).toBeLessThan(num(small, 'cy'))
    // 400 tokens against 100: four times the area, twice the radius.
    expect(num(small, 'r') / num(large, 'r')).toBeCloseTo(2)
    expect(num(large, 'r') / num(open, 'r')).toBeCloseTo(2)
  })

  it('draws equal dots without a sizeKey', async () => {
    const { fixture, dots } = await render()
    fixture.componentInstance.sizeKey.set(undefined)
    await fixture.whenStable()
    expect(new Set(dots().map((d) => d.getAttribute('r'))).size).toBe(1)
  })

  it('has number ticks on both axes', async () => {
    const { el } = await render()
    const ticks = (slot: string) =>
      Array.from(el.querySelectorAll(`[data-slot="${slot}"] text`), (t) => Number(t.textContent))
    expect(ticks('chart-x-axis')).toContain(0)
    expect(Math.max(...ticks('chart-x-axis'))).toBeGreaterThanOrEqual(15)
    expect(Math.max(...ticks('chart-y-axis'))).toBeGreaterThanOrEqual(900)
    expect(el.querySelectorAll('[data-direction="vertical"]').length).toBe(
      ticks('chart-x-axis').length,
    )
  })

  it('walks the points from left to right with the arrows, with a tooltip', async () => {
    const { svg, press, text, el } = await render()
    expect(svg.getAttribute('tabindex')).toBe('0')
    await press('ArrowRight')
    expect(text('chart-tooltip-label')).toBe('Open 8B')
    expect(text('chart-tooltip')).toContain('Cost')
    expect(text('chart-tooltip')).toContain('450')
    expect(text('chart-tooltip')).toContain('Tokens')
    await press('ArrowDown')
    expect(text('chart-tooltip-label')).toBe('Small')
    expect(el.querySelectorAll('[data-slot="chart-point"][data-active]').length).toBe(1)
    await press('End')
    expect(text('chart-tooltip-label')).toBe('Large')
    await press('Escape')
    expect(text('chart-tooltip')).toBe('')
  })

  it('shows the point under the pointer and names the series', async () => {
    const { fixture, svg, dots, text } = await render()
    const small = dots()[0]
    svg.dispatchEvent(
      new MouseEvent('pointermove', {
        clientX: num(small, 'cx'),
        clientY: num(small, 'cy'),
        bubbles: true,
      }),
    )
    await fixture.whenStable()
    expect(text('chart-tooltip-label')).toBe('Small')
    expect(text('chart-legend')).toContain('Hosted')
    expect(text('chart-legend')).toContain('Open')
    expect(svg.getAttribute('aria-label')).toBe('Scatter chart: Hosted, Open')
  })

  it('has no axe violations', async () => {
    const { fixture } = await render()
    await expect(fixture.nativeElement).toHaveNoViolations()
  })
})

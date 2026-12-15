import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IV_CHART_IMPORTS, IvChartConfig, IvChartDatum } from '@inlaylab/ivorie/chart'

const DATA: IvChartDatum[] = [
  { month: 'Jan', revenue: 42000, growth: 3 },
  { month: 'Feb', revenue: 47000, growth: 12 },
  { month: 'Mar', revenue: 45000, growth: -4 },
]

@Component({
  imports: [IV_CHART_IMPORTS],
  template: `
    <iv-chart [config]="config">
      <svg ivBarChart [data]="data">
        <g ivCartesianGrid />
        <g ivXAxis dataKey="month" />
        <g ivYAxis />
        <g ivYAxis yAxisId="rate" orientation="right" [width]="40" />
        <g ivBar dataKey="revenue" />
        <g ivLine dataKey="growth" yAxisId="rate" />
      </svg>
      <iv-chart-tooltip />
      <iv-chart-legend />
    </iv-chart>
  `,
})
class Host {
  config: IvChartConfig = {
    revenue: { label: 'Revenue', color: 'var(--chart-1)' },
    growth: { label: 'Growth', color: 'var(--chart-2)' },
  }
  data = DATA
}

async function render() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const [left, right] = Array.from(el.querySelectorAll('[data-slot="chart-y-axis"]'))
  const labels = (axis: Element) =>
    Array.from(axis.querySelectorAll('text'), (t) => ({
      value: Number(t.textContent),
      x: Number(t.getAttribute('x')),
      y: Number(t.getAttribute('y')),
      anchor: t.getAttribute('text-anchor'),
    }))
  return { fixture, el, left: labels(left), right: labels(right) }
}

describe('Bar and line with a second y axis', () => {
  it('gives each axis its own scale, the right one on the right', async () => {
    const { left, right } = await render()
    expect(Math.max(...left.map((t) => t.value))).toBeGreaterThanOrEqual(47000)
    expect(Math.max(...right.map((t) => t.value))).toBeLessThan(100)
    expect(Math.min(...right.map((t) => t.value))).toBeLessThanOrEqual(-4)
    expect(right[0].x).toBeGreaterThan(left[0].x)
    expect(right[0].x).toBeLessThan(320)
    expect(left[0].anchor).toBe('end')
    expect(right[0].anchor).toBe('start')
  })

  it('puts the ticks of both axes on the same grid lines', async () => {
    const { left, right, el } = await render()
    expect(right.map((t) => t.y)).toEqual(left.map((t) => t.y))
    expect(el.querySelectorAll('[data-direction="horizontal"]').length).toBe(left.length)
  })

  it('draws the line against the right axis', async () => {
    const { el, right } = await render()
    const [a, b] = right
    const y = (value: number) => a.y + ((value - a.value) / (b.value - a.value)) * (b.y - a.y)
    const dots = Array.from(el.querySelectorAll('[data-slot="chart-dot"]'))
    expect(dots.length).toBe(3)
    DATA.forEach((row, i) =>
      expect(Number(dots[i].getAttribute('cy'))).toBeCloseTo(y(row['growth'] as number)),
    )
  })

  it('has no axe violations', async () => {
    const { fixture } = await render()
    await expect(fixture.nativeElement).toHaveNoViolations()
  })
})

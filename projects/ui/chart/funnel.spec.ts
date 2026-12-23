import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IV_CHART_IMPORTS, IvChartConfig, IvChartDatum } from '@inlaylab/ivorie/chart'

const STEPS: IvChartDatum[] = [
  { step: 'Visited', users: 4000 },
  { step: 'Signed up', users: 1000 },
  { step: 'Paid', users: 250 },
]

@Component({
  imports: [IV_CHART_IMPORTS],
  template: `
    <iv-chart [config]="config">
      <svg ivFunnelChart [data]="data()" dataKey="users" nameKey="step"></svg>
      <iv-chart-tooltip />
    </iv-chart>
  `,
})
class Host {
  config: IvChartConfig = { users: { label: 'Users', color: 'var(--chart-1)' } }
  data = signal<IvChartDatum[]>(STEPS)
}

async function render() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const svg = el.querySelector('svg')!
  const steps = () => Array.from(el.querySelectorAll('[data-slot="chart-funnel-step"]'))
  const press = async (key: string) => {
    svg.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
    await fixture.whenStable()
  }
  const tooltip = () => el.querySelector('[data-slot="chart-tooltip"]')!.textContent ?? ''
  return { fixture, el, svg, steps, press, tooltip }
}

/** Widths of the top and bottom edges of a step's path: `M x,y L x,y L x,y L x,y Z`. */
function edges(step: Element): [number, number] {
  const n = step.querySelector('path')!.getAttribute('d')!.match(/-?[\d.]+/g)!.map(Number)
  return [n[2] - n[0], n[4] - n[6]]
}

describe('Funnel chart', () => {
  it('draws a step per row, as wide as its value and narrowing to the next', async () => {
    const { steps } = await render()
    expect(steps().length).toBe(3)
    const [a, b, c] = steps().map(edges)
    expect(b[0] / a[0]).toBeCloseTo(0.25)
    expect(a[1]).toBeCloseTo(b[0])
    expect(c[1]).toBeCloseTo(c[0])
  })

  it('writes the name, the value and the share of the previous step', async () => {
    const { steps } = await render()
    expect(steps()[0].textContent).toContain('Visited')
    expect(steps()[0].textContent).toContain('4,000')
    expect(steps()[0].textContent).not.toContain('%')
    expect(steps()[2].textContent).toContain('250')
    expect(steps()[2].textContent).toContain('25% of previous')
  })

  it('says every step in the label, since the svg is an image', async () => {
    const { svg } = await render()
    expect(svg.getAttribute('aria-label')).toBe(
      'Funnel chart: Visited 4,000, Signed up 1,000 (25% of previous), Paid 250 (25% of previous)',
    )
  })

  it('skips rows with no value, and gives no share after a zero', async () => {
    const { fixture, steps } = await render()
    fixture.componentInstance.data.set([
      { step: 'A', users: 0 },
      { step: 'B' },
      { step: 'C', users: 5 },
    ])
    await fixture.whenStable()
    expect(steps().length).toBe(2)
    expect(steps()[1].textContent).not.toContain('%')
  })

  it('walks the steps with the arrows, with a tooltip', async () => {
    const { press, tooltip, steps } = await render()
    await press('ArrowDown')
    await press('ArrowDown')
    expect(tooltip()).toContain('Signed up')
    expect(tooltip()).toContain('1,000')
    expect(tooltip()).toContain('25%')
    expect(steps()[1].hasAttribute('data-active')).toBe(true)
  })

  it('has no axe violations', async () => {
    const { fixture } = await render()
    await expect(fixture.nativeElement).toHaveNoViolations()
  })
})

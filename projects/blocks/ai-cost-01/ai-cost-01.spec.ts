import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { AiCost01, meta } from './ai-cost-01'
import { cost, models, usage } from './data'

async function render() {
  const fixture = TestBed.createComponent(AiCost01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const pick = async (label: string, value: string) => {
    const select = el.querySelector<HTMLSelectElement>(`select[aria-label="${label}"]`)!
    select.value = value
    select.dispatchEvent(new Event('change'))
    await fixture.whenStable()
  }
  const spend = () => el.querySelector('[data-testid="spend"]')!.textContent!.trim()
  const rows = () => el.querySelectorAll('tbody tr')
  return { el, pick, spend, rows }
}

const money = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

describe('ai-cost-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('AI cost 01')
    expect(meta.description.length).toBeGreaterThan(10)
    expect(meta.category).toBe('ai')
  })

  it('adds up the spend and lists each model', async () => {
    const { el, spend, rows } = await render()
    expect(spend()).toBe(money(usage.reduce((s, u) => s + cost(u), 0)))
    expect(rows().length).toBe(models.length)
    expect(el.querySelectorAll('[data-slot="chart-point"]').length).toBe(usage.length)
    expect(el.querySelectorAll('[data-testid="by-day"] [data-slot="chart-y-axis"]').length).toBe(2)
  })

  it('the model and range pickers change every number', async () => {
    const { el, pick, spend, rows } = await render()
    await pick('Model', models[0].id)
    expect(rows().length).toBe(1)
    expect(spend()).toBe(money(usage.filter((u) => u.model === models[0].id).reduce((s, u) => s + cost(u), 0)))
    await pick('Range', '7')
    expect(el.querySelectorAll('[data-slot="chart-point"]').length).toBe(7)
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})

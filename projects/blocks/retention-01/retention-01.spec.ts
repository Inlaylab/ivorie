import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { cohorts } from './data'
import { Retention01, meta } from './retention-01'

async function render() {
  const fixture = TestBed.createComponent(Retention01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const pick = async (value: string) => {
    const select = el.querySelector<HTMLSelectElement>('select[aria-label="Period"]')!
    select.value = value
    select.dispatchEvent(new Event('change'))
    await fixture.whenStable()
  }
  const rows = () => el.querySelectorAll('[data-slot="heatmap"] tbody tr')
  const signups = () => el.querySelector('[data-testid="signups"]')!.textContent!.trim()
  const sum = (n: number) => cohorts.slice(-n).reduce((s, c) => s + c.size, 0).toLocaleString('en-US')
  const funnel = () => el.querySelector('svg[data-testid="funnel"]')!.getAttribute('aria-label')
  return { el, pick, rows, signups, sum, funnel }
}

describe('retention-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Retention 01')
    expect(meta.description.length).toBeGreaterThan(10)
    expect(meta.category).toBe('data')
  })

  it('shows six cohorts and a funnel that starts at their sign-ups', async () => {
    const { rows, signups, sum, funnel } = await render()
    expect(rows().length).toBe(6)
    expect(signups()).toBe(sum(6))
    expect(funnel()).toContain(`Signed up ${sum(6)}`)
  })

  it('the period picker changes the heatmap and the funnel', async () => {
    const { pick, rows, signups, sum, funnel } = await render()
    await pick('3')
    expect(rows().length).toBe(3)
    expect(signups()).toBe(sum(3))
    await pick('12')
    expect(rows().length).toBe(12)
    expect(funnel()).toContain(`Signed up ${sum(12)}`)
  })

  it('has data that adds up', () => {
    cohorts.forEach((c, i) => {
      expect(c.retention.length).toBe(cohorts.length - i)
      expect(c.retention[0]).toBe(100)
      expect([c.size, ...c.funnel]).toEqual([c.size, ...c.funnel].sort((a, b) => b - a))
    })
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})

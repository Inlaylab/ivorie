import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { groups, plans } from './data'
import { Pricing02, meta } from './pricing-02'

async function render() {
  const fixture = TestBed.createComponent(Pricing02)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: Element) => {
    ;(target as HTMLElement).click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}

describe('pricing-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Pricing 02')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  const heads = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('thead th[data-plan]')]
  const hidden = (el: HTMLElement) => heads(el).map((th) => th.classList.contains('hidden'))

  it('has one column per plan and one row per feature', async () => {
    const { el } = await render()
    expect(heads(el).length).toBe(plans.length)
    const rows = groups.reduce((n, g) => n + g.features.length, 0)
    expect(el.querySelectorAll('tbody th[scope="row"]').length).toBe(rows)
  })

  it('every feature has a value per plan, and ticks have words', async () => {
    const { el } = await render()
    for (const g of groups) for (const f of g.features) expect(f.values.length, f.name).toBe(plans.length)
    expect(el.textContent).toContain('Not included')
  })

  it('in a narrow slot the picker chooses the plan column', async () => {
    const { el, click } = await render()
    expect(hidden(el)).toEqual([true, false, true])
    const scale = [...el.querySelectorAll('[role="group"] button')].find((b) => b.textContent!.trim() === 'Scale')!
    await click(scale)
    expect(hidden(el)).toEqual([true, true, false])
    expect(scale.getAttribute('aria-pressed')).toBe('true')
  })

  it('choosing a plan says what was chosen', async () => {
    const { el, click } = await render()
    await click([...el.querySelectorAll('tfoot button')].find((b) => b.getAttribute('aria-label') === 'Choose Scale')!)
    expect(el.querySelector('[data-testid="chosen"]')!.textContent).toContain('Scale selected')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

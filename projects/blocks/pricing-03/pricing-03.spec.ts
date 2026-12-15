import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { estimate } from './data'
import { Pricing03, meta } from './pricing-03'

async function render() {
  const fixture = TestBed.createComponent(Pricing03)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: Element) => {
    ;(target as HTMLElement).click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}

describe('pricing-03', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Pricing 03')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('charges per seat, plus each started thousand of extra build minutes', () => {
    expect(estimate(5, 3000)).toEqual({ seats: 100, extra: 0, total: 100 })
    expect(estimate(5, 3500)).toEqual({ seats: 100, extra: 8, total: 108 })
    expect(estimate(10, 15000)).toEqual({ seats: 200, extra: 96, total: 296 })
    expect(estimate(1, 0)).toEqual({ seats: 20, extra: 0, total: 20 })
  })

  it('the sliders change the total', async () => {
    const { el, fixture } = await render()
    const total = () => el.querySelector('[data-testid="total"]')!.textContent
    expect(total()).toContain('$108')
    el.querySelector('[role="slider"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    await fixture.whenStable()
    expect(total()).toContain('$128')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

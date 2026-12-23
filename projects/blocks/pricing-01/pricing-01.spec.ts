import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Pricing01, meta } from './pricing-01'

async function render() {
  const fixture = TestBed.createComponent(Pricing01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: Element) => {
    ;(target as HTMLElement).click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}

describe('pricing-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Pricing 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  const prices = (el: HTMLElement) => [...el.querySelectorAll('[data-testid="price"]')].map((p) => p.textContent!.trim())
  const said = (el: HTMLElement) => el.querySelector('[data-testid="chosen"]')!.textContent

  it('shows monthly prices, then yearly ones when switched', async () => {
    const { el, click } = await render()
    expect(prices(el)).toEqual(['$0', '$20', '$50'])
    await click(el.querySelector('[role="switch"]')!)
    expect(prices(el)).toEqual(['$0', '$16', '$40'])
    expect(el.textContent).toContain('$192 per seat, billed once a year')
  })

  it('marks one plan as recommended, with a label and the hero card', async () => {
    const { el } = await render()
    const hero = [...el.querySelectorAll('iv-card[data-emphasis="hero"]')]
    expect(hero.length).toBe(1)
    expect(hero[0].querySelector('[data-testid="recommended"]')!.textContent!.trim()).toBe('Recommended')
    expect(hero[0].textContent).toContain('Pro')
    expect(el.querySelectorAll('[data-testid="recommended"]').length).toBe(1)
  })

  it('choosing a plan says what was chosen', async () => {
    const { el, click } = await render()
    await click([...el.querySelectorAll('button')].find((b) => b.textContent!.includes('Choose Pro'))!)
    expect(said(el)).toContain('Pro, billed monthly')
    await click(el.querySelector('[role="switch"]')!)
    expect(said(el)).toContain('Pro, billed yearly')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

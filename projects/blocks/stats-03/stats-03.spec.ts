import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Stats03, meta } from './stats-03'

async function render() {
  const fixture = TestBed.createComponent(Stats03)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: Element) => {
    ;(target as HTMLElement).click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}

describe('stats-03', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Stats 03')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  const panel = (el: HTMLElement) => el.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])')!
  const total = (el: HTMLElement) => panel(el).querySelector('[data-testid="total"]')!.textContent

  it('the total is the sum of the regions shown', async () => {
    const { el } = await render()
    expect(total(el)).toContain('2,314 million')
    expect(panel(el).querySelectorAll('[role="listitem"]').length).toBe(5)
  })

  it('the period tabs change the numbers', async () => {
    const { el, click } = await render()
    await click(el.querySelectorAll('[role="tab"]')[1])
    expect(total(el)).toContain('541 million')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

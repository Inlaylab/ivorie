import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { stages } from './data'
import { How02, meta } from './how-02'

async function render() {
  const fixture = TestBed.createComponent(How02)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: Element) => {
    ;(target as HTMLElement).click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}

describe('how-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('How 02')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('shows each stage with its time', async () => {
    const { el } = await render()
    const items = el.querySelectorAll('ol > li')
    expect(items.length).toBe(stages.length)
    expect(items[0].textContent).toContain(stages[0].title)
    expect(items[0].textContent).toContain(`${stages[0].seconds} s`)
  })

  it('the total is the sum of the stages', async () => {
    const { el } = await render()
    expect(el.querySelector('[data-testid="total"]')!.textContent).toContain('1 min 48 s')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

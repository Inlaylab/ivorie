import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { steps } from './data'
import { How01, meta } from './how-01'

async function render() {
  const fixture = TestBed.createComponent(How01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: Element) => {
    ;(target as HTMLElement).click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}

describe('how-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('How 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('lists the steps in order, each with a command to copy', async () => {
    const { el } = await render()
    const items = el.querySelectorAll('ol > li')
    expect(items.length).toBe(steps.length)
    items.forEach((li, i) => {
      expect(li.querySelector('h3')!.textContent).toContain(steps[i].title)
      expect(li.querySelector('code')!.textContent).toContain(steps[i].command)
      expect(li.querySelector('button')!.getAttribute('aria-label')).toBe(`Copy command for step ${i + 1}`)
    })
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

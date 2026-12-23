import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Agent01, meta } from './agent-01'

async function render() {
  const fixture = TestBed.createComponent(Agent01)
  await fixture.whenStable()
  return { fixture, el: fixture.nativeElement as HTMLElement }
}

describe('agent-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title.length).toBeGreaterThan(3)
    expect(meta.description.length).toBeGreaterThan(10)
    expect(meta.category).toBe('ai')
  })

  it('approving the command finishes the plan', async () => {
    const { el, fixture } = await render()
    const count = () => el.querySelector('[data-slot="plan-count"]')!.textContent
    expect(count()).toBe('2 of 3 done')
    ;(el.querySelectorAll('[data-slot="tool-approval"] button')[1] as HTMLButtonElement).click()
    await fixture.whenStable()
    expect(count()).toBe('3 of 3 done')
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})

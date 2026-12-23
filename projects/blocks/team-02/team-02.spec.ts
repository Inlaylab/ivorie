import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { people, roles } from './data'
import { Team02, meta } from './team-02'

async function render() {
  const fixture = TestBed.createComponent(Team02)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const all = (s: string) => [...el.querySelectorAll<HTMLElement>(s)]
  const click = async (text: string) => {
    const hit = all('button').find((b) => b.textContent!.trim() === text)
    if (!hit) throw new Error('no button ' + text)
    hit.click()
    await fixture.whenStable()
  }
  const type = async (id: string, value: string) => {
    const field = el.querySelector<HTMLInputElement>('#' + id)
    if (!field) throw new Error('no field #' + id)
    field.value = value
    field.dispatchEvent(new Event('input'))
    field.dispatchEvent(new Event('change'))
    field.dispatchEvent(new Event('blur'))
    await fixture.whenStable()
  }
  const errors = () => all('[data-slot="field-error"]:not(:empty)').length
  return { fixture, el, all, click, type, errors }
}

describe('team-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Team 02')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('finds who owns a topic, and says when nobody does', async () => {
    const { el, all, type } = await render()
    expect(all('[data-testid="person"]').length).toBe(people.length)
    await type('team-02-search', 'billing')
    expect(all('[data-testid="person"]').length).toBe(1)
    await type('team-02-search', 'zzzz')
    expect(all('[data-testid="person"]').length).toBe(0)
    expect(el.textContent).toContain('Nobody owns')
    await expect(el).toHaveNoViolations()
  })

  it('opens an open role', async () => {
    const { all, fixture } = await render()
    expect(all('[data-testid="role"]').length).toBe(roles.length)
    const trigger = all('[data-testid="role"] button')[0]
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    trigger.click()
    await fixture.whenStable()
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

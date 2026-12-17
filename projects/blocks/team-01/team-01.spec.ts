import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { members } from './data'
import { Team01, meta } from './team-01'

async function render() {
  const fixture = TestBed.createComponent(Team01)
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

describe('team-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Team 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('shows each person with initials and a mail link, no photos', async () => {
    const { el, all } = await render()
    expect(all('article').length).toBe(members.length)
    expect(el.querySelector('img')).toBeNull()
    expect(all('a[href^="mailto:"]').length).toBe(members.length)
  })

  it('filters by area', async () => {
    const { all, click } = await render()
    await click('Platform')
    expect(all('article').length).toBe(members.filter((m) => m.area === 'Platform').length)
    await click('Everyone')
    expect(all('article').length).toBe(members.length)
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Activity01, meta } from './activity-01'
import { activity } from './data'

async function render() {
  const fixture = TestBed.createComponent(Activity01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const items = () => [...el.querySelectorAll('[data-slot="timeline-item"]')]
  const days = () => [...el.querySelectorAll('section h2')].map((h) => h.textContent!.trim())
  const click = async (selector: string) => {
    el.querySelector<HTMLElement>(selector)!.click()
    await fixture.whenStable()
  }
  return { el, items, days, click }
}

describe('activity-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Activity 01')
    expect(meta.category).toBe('activity')
  })

  it('groups every event under its day, newest first', async () => {
    const { items, days } = await render()
    expect(items().length).toBe(activity.length)
    expect(days()).toEqual(['Monday, November 23', 'Sunday, November 22', 'Friday, November 20'])
  })

  it('filters by kind and drops empty days', async () => {
    const { items, days, click } = await render()
    await click('button[value="member"]')
    const members = activity.filter((a) => a.kind === 'member')
    expect(items().length).toBe(members.length)
    expect(days().length).toBe(new Set(members.map((a) => a.at.slice(0, 10))).size)
    expect(days().length).toBeLessThan(3)
    await click('button[value="member"]')
    expect(items().length).toBe(activity.length)
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})

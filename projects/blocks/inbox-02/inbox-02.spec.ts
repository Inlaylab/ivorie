import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { notifications } from './data'
import { Inbox02, meta } from './inbox-02'

async function render() {
  const fixture = TestBed.createComponent(Inbox02)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: string | HTMLElement) => {
    ;(typeof target === 'string' ? document.querySelector<HTMLElement>(target)! : target).click()
    await fixture.whenStable()
  }
  const trigger = el.querySelector<HTMLButtonElement>('[data-bell]')!
  const panel = () => document.querySelector<HTMLElement>('[data-slot="popover-content"]')!
  const rows = () => [...panel().querySelectorAll<HTMLElement>('[role="tabpanel"]:not([hidden]) [data-notification]')]
  const tab = (name: string) =>
    [...panel().querySelectorAll<HTMLElement>('[role="tab"]')].find((t) => t.textContent!.trim().startsWith(name))!
  return { el, click, trigger, panel, rows, tab }
}

describe('inbox-02', () => {
  const start = notifications.filter((n) => n.unread).length

  it('has meta for the registry', () => {
    expect(meta.title).toBe('Inbox 02')
    expect(meta.category).toBe('inbox')
  })

  it('the bell says how many are unread', async () => {
    const { trigger } = await render()
    expect(trigger.getAttribute('aria-label')).toBe(`Notifications, ${start} unread`)
  })

  it('tabs filter the list', async () => {
    const { click, trigger, rows, tab } = await render()
    await click(trigger)
    expect(rows().length).toBe(notifications.length)
    await click(tab('Unread'))
    expect(rows().length).toBe(start)
    await click(tab('Mentions'))
    expect(rows().length).toBe(notifications.filter((n) => n.mention).length)
  })

  it('picking one marks it read and keeps focus in the popover', async () => {
    const { click, trigger, panel, rows, tab } = await render()
    await click(trigger)
    await click(tab('Unread'))
    rows()[0].focus()
    await click(rows()[0])
    expect(rows().length).toBe(start - 1)
    expect(panel().contains(document.activeElement)).toBe(true)
    expect(trigger.getAttribute('aria-label')).toBe(`Notifications, ${start - 1} unread`)
  })

  it('mark all read empties the unread tab', async () => {
    const { click, trigger, panel, rows, tab } = await render()
    await click(trigger)
    await click('[data-read-all]')
    expect(trigger.getAttribute('aria-label')).toBe('Notifications, 0 unread')
    await click(tab('Unread'))
    expect(rows().length).toBe(0)
    expect(panel().textContent).toContain('You are all caught up.')
  })

  it('has no axe violations', async () => {
    const { el, click, trigger, panel } = await render()
    await expect(el).toHaveNoViolations()
    await click(trigger)
    await expect(panel()).toHaveNoViolations()
  })
})

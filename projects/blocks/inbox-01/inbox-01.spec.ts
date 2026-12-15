import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { threads } from './data'
import { Inbox01, meta } from './inbox-01'

async function render() {
  const fixture = TestBed.createComponent(Inbox01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const rows = () => [...el.querySelectorAll<HTMLButtonElement>('[data-thread]')]
  const click = async (target: string | HTMLElement) => {
    ;(typeof target === 'string' ? el.querySelector<HTMLElement>(target)! : target).click()
    await fixture.whenStable()
  }
  const type = async (text: string) => {
    const box = el.querySelector('textarea')!
    box.value = text
    box.dispatchEvent(new Event('input'))
    await fixture.whenStable()
  }
  const unread = () => el.querySelector('[data-testid="unread"]')!.textContent!.trim()
  return { el, rows, click, type, unread }
}

describe('inbox-01', () => {
  const start = threads.filter((t) => t.unread).length

  it('has meta for the registry', () => {
    expect(meta.title).toBe('Inbox 01')
    expect(meta.category).toBe('inbox')
  })

  it('lists the threads and counts the unread ones', async () => {
    const { el, rows, unread } = await render()
    expect(rows().length).toBe(threads.length)
    expect(unread()).toBe(`${start} unread`)
    expect(el.querySelector('textarea')).toBeNull()
  })

  it('opening a thread marks it read, and it can be marked unread again', async () => {
    const { el, rows, click, unread } = await render()
    await click(rows()[0])
    expect(rows()[0].getAttribute('aria-current')).toBe('true')
    expect(el.querySelector('h2')!.textContent!.trim()).toBe(threads[0].subject)
    expect(unread()).toBe(`${start - 1} unread`)
    await click('[data-mark-unread]')
    expect(unread()).toBe(`${start} unread`)
    expect(el.querySelector('textarea')).toBeNull()
    expect(document.activeElement).toBe(rows()[0])
  })

  it('back closes the thread and returns focus to its row', async () => {
    const { el, rows, click } = await render()
    await click(rows()[1])
    // On a phone the list hides while a thread is open.
    expect(el.querySelector('[data-list]')!.classList).toContain('hidden')
    await click('[data-back]')
    expect(el.querySelector('[data-list]')!.classList).not.toContain('hidden')
    expect(el.querySelector('textarea')).toBeNull()
    expect(document.activeElement).toBe(rows()[1])
  })

  it('sends a reply, and keeps each thread its own draft', async () => {
    const { el, rows, click, type } = await render()
    await click(rows()[0])
    await click('[data-send]')
    expect(el.querySelectorAll('[data-message]').length).toBe(threads[0].messages.length)
    await type('Half a thought')
    await click(rows()[1])
    expect(el.querySelector('textarea')!.value).toBe('')
    await click(rows()[0])
    expect(el.querySelector('textarea')!.value).toBe('Half a thought')
    await click('[data-send]')
    const messages = el.querySelectorAll('[data-message]')
    expect(messages.length).toBe(threads[0].messages.length + 1)
    expect(messages[messages.length - 1].textContent).toContain('Half a thought')
    expect(el.querySelector('textarea')!.value).toBe('')
  })

  it('has no axe violations', async () => {
    const { el, rows, click } = await render()
    await expect(el).toHaveNoViolations()
    await click(rows()[0])
    await expect(el).toHaveNoViolations()
  })
})

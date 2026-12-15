import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Chat02, meta } from './chat-02'
import { messages } from './data'

async function render() {
  const fixture = TestBed.createComponent(Chat02)
  await fixture.whenStable()
  return { fixture, el: fixture.nativeElement as HTMLElement }
}

describe('chat-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Chat 02')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('shows user messages in bubbles on the right and replies as responses', async () => {
    const { el } = await render()
    const rows = el.querySelectorAll('[data-slot="message"]')
    expect(rows.length).toBe(messages.length)
    expect(el.querySelectorAll('[data-slot="bubble"]').length).toBe(messages.filter((m) => m.role === 'user').length)
    const replies = el.querySelectorAll('[data-slot="response"]')
    expect(replies.length).toBe(messages.filter((m) => m.role === 'assistant').length)
    expect(replies[0].querySelectorAll('p').length).toBe(3)
  })

  it('sending adds the message and waits for a reply; Stop ends the wait', async () => {
    const { el, fixture } = await render()
    const field = el.querySelector('textarea')!
    field.value = 'Add a line about the new API limits.'
    field.dispatchEvent(new Event('input'))
    await fixture.whenStable()
    ;(el.querySelector('[data-slot="prompt-input-submit"]') as HTMLButtonElement).click()
    await fixture.whenStable()
    expect(el.querySelectorAll('[data-slot="bubble"]').length).toBe(3)
    expect(el.textContent).toContain('Thinking…')
    const stop = el.querySelector('[data-slot="prompt-input-submit"]') as HTMLButtonElement
    expect(stop.getAttribute('aria-label')).toBe('Stop')
    stop.click()
    await fixture.whenStable()
    expect(el.textContent).not.toContain('Thinking…')
    expect(el.querySelectorAll('[data-slot="message"]').length).toBe(messages.length + 1)
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})

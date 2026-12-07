import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Chat01, meta } from './chat-01'
import { suggestions } from './data'

async function render() {
  const fixture = TestBed.createComponent(Chat01)
  await fixture.whenStable()
  return { fixture, el: fixture.nativeElement as HTMLElement }
}

describe('chat-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Chat 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('shows a heading, the message field and one button per suggestion', async () => {
    const { el } = await render()
    expect(el.querySelector('h1')!.textContent).toContain('What are you working on?')
    expect(el.querySelector('textarea')!.getAttribute('aria-label')).toBe('Message Acme Assistant')
    const chips = el.querySelectorAll('[aria-label="Suggestions"] button')
    expect([...chips].map((b) => b.textContent!.trim())).toEqual(suggestions)
  })

  it('a suggestion fills the field and focuses it, without sending', async () => {
    const { el, fixture } = await render()
    ;(el.querySelector('[aria-label="Suggestions"] button') as HTMLButtonElement).click()
    await fixture.whenStable()
    const field = el.querySelector('textarea')!
    expect(field.value).toBe(suggestions[0])
    expect(document.activeElement).toBe(field)
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})

import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Command01, meta } from './command-01'
import { commands, recentIds } from './data'

async function render() {
  const fixture = TestBed.createComponent(Command01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const modK = async () => {
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))
    await fixture.whenStable()
  }
  // A closing dialog stays in the DOM for its exit animation.
  const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]:not([data-state="closed"])')
  const options = () => [...dialog()!.querySelectorAll<HTMLElement>('[role="option"]:not([hidden])')]
  const headings = () =>
    [...dialog()!.querySelectorAll<HTMLElement>('[role="group"]:not([hidden]) [cmdk-group-heading]')].map((h) =>
      h.textContent!.trim(),
    )
  const type = async (text: string) => {
    const input = dialog()!.querySelector('input')!
    input.value = text
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
  }
  const pick = async (label: string) => {
    options()
      .find((o) => o.textContent!.trim() === label)!
      .click()
    await fixture.whenStable()
  }
  return { fixture, el, modK, dialog, options, headings, type, pick }
}

describe('command-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Command 01')
    expect(meta.category).toBe('command')
  })

  it('mod+k opens and closes the palette', async () => {
    const { modK, dialog } = await render()
    expect(dialog()).toBeNull()
    await modK()
    expect(dialog()).not.toBeNull()
    await modK()
    expect(dialog()).toBeNull()
  })

  it('shows recent items first, then the groups', async () => {
    const { modK, options, headings } = await render()
    await modK()
    expect(headings()).toEqual(['Recent', 'Go to', 'Actions'])
    expect(options().length).toBe(recentIds.length + commands.length)
  })

  it('a search hides recent and matches keywords', async () => {
    const { modK, options, headings, type } = await render()
    await modK()
    await type('token')
    expect(headings()).toEqual(['Actions'])
    expect(options().map((o) => o.textContent!.trim())).toEqual(['Create API key'])
  })

  it('a pick runs, closes, and moves to the top of recent', async () => {
    const { el, modK, dialog, options, pick, fixture } = await render()
    await modK()
    await pick('API usage')
    expect(dialog()).toBeNull()
    expect(el.querySelector('h1')!.textContent!.trim()).toBe('API usage')
    el.querySelector<HTMLButtonElement>('[data-open]')!.click()
    await fixture.whenStable()
    expect(options()[0].textContent!.trim()).toBe('API usage')
  })

  it('an action reports what it did', async () => {
    const { el, modK, pick } = await render()
    await modK()
    await pick('Invite teammate')
    expect(el.querySelector('[role="status"]')!.textContent).toContain('Invite teammate')
  })

  it('has no axe violations', async () => {
    const { el, modK, dialog } = await render()
    await expect(el).toHaveNoViolations()
    await modK()
    await expect(dialog()!).toHaveNoViolations()
  })
})

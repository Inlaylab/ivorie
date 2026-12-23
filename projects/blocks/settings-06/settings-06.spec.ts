import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Settings06, meta } from './settings-06'

async function render() {
  const fixture = TestBed.createComponent(Settings06)
  await fixture.whenStable()
  return { fixture, el: fixture.nativeElement as HTMLElement }
}

describe('settings-06', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Settings 06')
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })

  it('invites an email and lists it as invited', async () => {
    const { el, fixture } = await render()
    const input = el.querySelector<HTMLInputElement>('[data-slot="tags-input-input"]')!
    input.value = 'dee@example.com,'
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
    el.querySelector<HTMLButtonElement>('[data-invite]')!.click()
    await fixture.whenStable()
    expect(el.querySelectorAll('tbody tr').length).toBe(4)
    expect(el.querySelector('[aria-live]:not(:empty)')!.textContent).toContain('dee@example.com')
  })

  it('removes a member after a confirm', async () => {
    const { el, fixture } = await render()
    el.querySelector<HTMLButtonElement>('[aria-label="Actions for Ben Okafor"]')!.click()
    await fixture.whenStable()
    ;[...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((i) => i.textContent!.includes('Remove'))!.click()
    await fixture.whenStable()
    document.querySelector<HTMLButtonElement>('[data-confirm]')!.click()
    await fixture.whenStable()
    expect(el.querySelectorAll('tbody tr').length).toBe(2)
  })
})

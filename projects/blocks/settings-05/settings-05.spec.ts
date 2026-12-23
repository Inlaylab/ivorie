import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Settings05, meta } from './settings-05'

async function render() {
  const fixture = TestBed.createComponent(Settings05)
  await fixture.whenStable()
  return { fixture, el: fixture.nativeElement as HTMLElement }
}

describe('settings-05', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Settings 05')
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })

  it('changes the plan from the dialog', async () => {
    const { el, fixture } = await render()
    ;[...el.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent!.includes('Change plan'))!.click()
    await fixture.whenStable()
    document.querySelector<HTMLButtonElement>('button#settings-05-business')!.click()
    await fixture.whenStable()
    document.querySelector<HTMLButtonElement>('[data-confirm]')!.click()
    await fixture.whenStable()
    expect(el.textContent).toContain('Business plan')
  })
})

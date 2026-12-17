import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Settings07, meta } from './settings-07'

async function render() {
  const fixture = TestBed.createComponent(Settings07)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (selector: string) => {
    document.querySelector<HTMLButtonElement>(selector)!.click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}

describe('settings-07', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Settings 07')
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })

  it('shows the secret after a key is created', async () => {
    const { el, click, fixture } = await render()
    await click('[data-create]')
    const input = document.querySelector<HTMLInputElement>('#settings-07-name')!
    input.value = 'Deploy bot'
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
    await click('[data-confirm]')
    expect(document.querySelector<HTMLInputElement>('#settings-07-secret')!.value).toBe('sk_example_replace_me')
    expect(el.textContent).toContain('Deploy bot')
  })

  it('revokes a key after a confirm', async () => {
    const { el, click } = await render()
    await click('[aria-label="Revoke CI pipeline"]')
    await click('[data-revoke]')
    expect(el.querySelectorAll('tbody tr').length).toBe(1)
  })
})

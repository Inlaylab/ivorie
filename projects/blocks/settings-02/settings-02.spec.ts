import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { PasswordChange, SecuritySettings } from './components/security-settings'
import { Settings02, meta } from './settings-02'

async function render() {
  const fixture = TestBed.createComponent(SecuritySettings)
  const changes: PasswordChange[] = []
  fixture.componentInstance.passwordChanged.subscribe((v) => changes.push(v))
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const type = async (selector: string, value: string) => {
    const input = el.querySelector<HTMLInputElement>(selector)!
    input.value = value
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
  }
  const submit = () => el.querySelector<HTMLButtonElement>('button[type="submit"]')!
  return { fixture, el, changes, type, submit }
}

describe('settings-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Settings 02')
  })

  it('the page has no axe violations', async () => {
    const fixture = TestBed.createComponent(Settings02)
    await fixture.whenStable()
    await expect(fixture.nativeElement).toHaveNoViolations()
  })

  it('changes the password only when every rule is met', async () => {
    const { changes, type, submit } = await render()
    await type('#settings-02-current', 'old-secret')
    await type('input#settings-02-new', 'short')
    expect(submit().disabled).toBe(true)
    await type('input#settings-02-new', 'Longer-secret-42')
    submit().click()
    expect(changes).toEqual([{ current: 'old-secret', next: 'Longer-secret-42' }])
  })

  it('signs out another session', async () => {
    const { el, fixture } = await render()
    el.querySelector<HTMLButtonElement>('[aria-label="Sign out Phone, Pune"]')!.click()
    await fixture.whenStable()
    expect(el.textContent).not.toContain('Phone, Pune')
  })
})

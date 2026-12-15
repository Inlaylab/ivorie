import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { ForgotPassword01, meta } from './forgot-password-01'

async function render() {
  const fixture = TestBed.createComponent(ForgotPassword01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const submit = async (email: string) => {
    const input = el.querySelector<HTMLInputElement>('input[type="email"]')!
    input.value = email
    input.dispatchEvent(new Event('input'))
    el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click()
    await fixture.whenStable()
  }
  return { fixture, el, submit }
}

describe('forgot-password-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Forgot password 01')
  })

  it('shows an error for a bad email', async () => {
    const { el, submit } = await render()
    await submit('nope')
    expect(el.querySelector('[data-slot="field-error"]')!.textContent).toContain('valid email')
    await expect(el).toHaveNoViolations()
  })

  it('confirms where the link went, and can go back', async () => {
    const { el, submit, fixture } = await render()
    await submit('ada@example.com')
    expect(el.textContent).toContain('Check your email')
    expect(el.textContent).toContain('ada@example.com')
    await expect(el).toHaveNoViolations()
    el.querySelector<HTMLButtonElement>('button')!.click()
    await fixture.whenStable()
    expect(el.querySelector('input[type="email"]')).not.toBeNull()
  })
})

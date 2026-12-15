import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { MagicLink01, meta } from './magic-link-01'

async function render() {
  const fixture = TestBed.createComponent(MagicLink01)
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

describe('magic-link-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Magic link 01')
  })

  it('shows an error for a bad email', async () => {
    const { el, submit } = await render()
    await submit('nope')
    expect(el.querySelector('[data-slot="field-error"]')!.textContent).toContain('valid email')
    await expect(el).toHaveNoViolations()
  })

  it('says where the link went and announces a resend', async () => {
    const { el, submit, fixture } = await render()
    await submit('ada@example.com')
    expect(el.textContent).toContain('ada@example.com')
    ;[...el.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent!.includes('Send it again'))!.click()
    await fixture.whenStable()
    expect(el.querySelector('[aria-live]')!.textContent).toContain('Sent again.')
    await expect(el).toHaveNoViolations()
  })
})

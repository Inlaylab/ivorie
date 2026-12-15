import { TestBed } from '@angular/core/testing'
import { describe, expect, it, vi } from 'vitest'
import { VerifyForm } from './components/verify-form'
import { Verify01, meta } from './verify-01'

async function render() {
  const fixture = TestBed.createComponent(VerifyForm)
  const codes: string[] = []
  fixture.componentInstance.submitted.subscribe((c) => codes.push(c))
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const button = (text: string) => [...el.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent!.includes(text))!
  const type = (value: string) => {
    const input = el.querySelector<HTMLInputElement>('input')!
    input.value = value
    input.dispatchEvent(new Event('input'))
  }
  return { fixture, el, codes, button, type }
}

describe('verify-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Verify 01')
  })

  it('the page has no axe violations', async () => {
    const fixture = TestBed.createComponent(Verify01)
    await fixture.whenStable()
    await expect(fixture.nativeElement).toHaveNoViolations()
  })

  it('asks for all six digits before it submits', async () => {
    const { el, codes, button, type, fixture } = await render()
    type('123')
    button('Verify').click()
    await fixture.whenStable()
    expect(el.querySelector('[data-slot="field-error"]')!.textContent).toContain('6 digits')
    expect(codes).toEqual([])
    type('123456')
    button('Verify').click()
    expect(codes).toEqual(['123456'])
  })

  it('resend waits before it can be used again', async () => {
    const { button, fixture } = await render()
    vi.useFakeTimers()
    try {
      button('Resend code').click()
      fixture.detectChanges()
      expect(button('Resend in 30s').disabled).toBe(true)
      vi.advanceTimersByTime(30_000)
      fixture.detectChanges()
      expect(button('Resend code').disabled).toBe(false)
    } finally {
      vi.useRealTimers()
    }
  })
})

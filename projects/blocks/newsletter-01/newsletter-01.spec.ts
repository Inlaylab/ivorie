import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Newsletter01, meta } from './newsletter-01'

async function render() {
  const fixture = TestBed.createComponent(Newsletter01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: Element) => {
    ;(target as HTMLElement).click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}

describe('newsletter-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Newsletter 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  async function submit(email: string) {
    const r = await render()
    const input = r.el.querySelector<HTMLInputElement>('input[type="email"]')!
    input.value = email
    input.dispatchEvent(new Event('input'))
    await r.click(r.el.querySelector('button[type="submit"]')!)
    const error = () => r.el.querySelector('[data-slot="field-error"]')?.textContent?.trim()
    return { ...r, input, error }
  }

  it('asks for an email when empty', async () => {
    const { error, input, el } = await submit('')
    expect(error()).toBe('Enter your email.')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.getAttribute('aria-describedby')).toBe('newsletter-01-error')
    await expect(el).toHaveNoViolations()
  })

  it('rejects a bad email', async () => {
    const { error } = await submit('nope')
    expect(error()).toBe('Enter a valid email, such as you@example.com.')
  })

  it('says where the confirmation went, and can start over', async () => {
    const { el, click } = await submit('ana@example.com')
    expect(el.querySelector('form')).toBeNull()
    expect(el.textContent).toContain('ana@example.com')
    await expect(el).toHaveNoViolations()
    await click([...el.querySelectorAll('button')].find((b) => b.textContent!.includes('Use a different email'))!)
    expect(el.querySelector<HTMLInputElement>('input[type="email"]')!.value).toBe('')
    expect(el.querySelector('[data-slot="field-error"]:not(:empty)')).toBeNull()
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

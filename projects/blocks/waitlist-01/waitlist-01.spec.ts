import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { waiting } from './data'
import { Waitlist01, meta } from './waitlist-01'

async function render() {
  const fixture = TestBed.createComponent(Waitlist01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const all = (s: string) => [...el.querySelectorAll<HTMLElement>(s)]
  const click = async (text: string) => {
    const hit = all('button').find((b) => b.textContent!.trim() === text)
    if (!hit) throw new Error('no button ' + text)
    hit.click()
    await fixture.whenStable()
  }
  const type = async (id: string, value: string) => {
    const field = el.querySelector<HTMLInputElement>('#' + id)
    if (!field) throw new Error('no field #' + id)
    field.value = value
    field.dispatchEvent(new Event('input'))
    field.dispatchEvent(new Event('change'))
    field.dispatchEvent(new Event('blur'))
    await fixture.whenStable()
  }
  const errors = () => all('[data-slot="field-error"]:not(:empty)').length
  return { fixture, el, all, click, type, errors }
}

describe('waitlist-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Waitlist 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('asks for a valid email and a use', async () => {
    const { el, click, errors } = await render()
    await click('Join the waitlist')
    expect(errors()).toBe(2)
    await expect(el).toHaveNoViolations()
  })

  it('joining shows the place in line and an invite link', async () => {
    const { el, click, type } = await render()
    await type('waitlist-01-email', 'mei@example.com')
    await type('waitlist-01-use', 'reviews')
    await click('Join the waitlist')
    expect(el.querySelector('form')).toBeNull()
    expect(el.textContent).toContain((waiting + 1).toLocaleString('en-US'))
    expect(el.querySelector('[data-slot="copy-button"]')).not.toBeNull()
    await expect(el).toHaveNoViolations()
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

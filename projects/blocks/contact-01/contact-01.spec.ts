import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Contact01, meta } from './contact-01'

async function render() {
  const fixture = TestBed.createComponent(Contact01)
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

describe('contact-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Contact 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('an empty submit shows an error per field and sends nothing', async () => {
    const { el, click, errors } = await render()
    await click('Send message')
    expect(errors()).toBe(3)
    expect(el.querySelector('form')).not.toBeNull()
    await expect(el).toHaveNoViolations()
  })

  it('a valid submit shows the sent state, and can start again', async () => {
    const { el, click, type, errors } = await render()
    await type('contact-01-name', 'Ana Ruiz')
    await type('contact-01-email', 'ana@example.com')
    await type('contact-01-message', 'Our deploys to eu-west are queued for four minutes.')
    await click('Send message')
    expect(el.querySelector('form')).toBeNull()
    expect(el.textContent).toContain('ana@example.com')
    await expect(el).toHaveNoViolations()
    await click('Send another message')
    expect(el.querySelector<HTMLInputElement>('#contact-01-name')!.value).toBe('')
    expect(errors()).toBe(0)
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

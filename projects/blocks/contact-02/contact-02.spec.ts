import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Contact02, meta } from './contact-02'

async function render() {
  const fixture = TestBed.createComponent(Contact02)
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

describe('contact-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Contact 02')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('the topic changes the fields and the reply time', async () => {
    const { el, fixture } = await render()
    expect(el.querySelector('#contact-02-seats')).not.toBeNull()
    expect(el.querySelector('#contact-02-project')).toBeNull()
    el.querySelector<HTMLInputElement>('input[value="support"]')!.click()
    await fixture.whenStable()
    expect(el.querySelector('#contact-02-seats')).toBeNull()
    expect(el.querySelector('#contact-02-project')).not.toBeNull()
    expect(el.querySelector('[data-testid="reply-time"]')!.textContent).toContain('4 hours')
  })

  it('an empty submit shows errors, consent included', async () => {
    const { el, click, errors } = await render()
    await click('Send request')
    expect(errors()).toBe(4)
    await expect(el).toHaveNoViolations()
  })

  it('a valid submit shows the sent state', async () => {
    const { el, fixture, click, type } = await render()
    await type('contact-02-name', 'Ben Okafor')
    await type('contact-02-email', 'ben@example.com')
    await type('contact-02-message', 'We run 40 services and want a quote for next year.')
    el.querySelector<HTMLButtonElement>('[role="checkbox"]')!.click()
    await fixture.whenStable()
    await click('Send request')
    expect(el.querySelector('form')).toBeNull()
    expect(el.textContent).toContain('ben@example.com')
    await expect(el).toHaveNoViolations()
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

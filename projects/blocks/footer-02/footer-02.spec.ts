import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { links } from './data'
import { Footer02, meta } from './footer-02'

async function render() {
  const fixture = TestBed.createComponent(Footer02)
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

describe('footer-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Footer 02')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('rejects a bad email', async () => {
    const { el, click, type, errors } = await render()
    await type('footer-02-email', 'nope')
    await click('Subscribe')
    expect(errors()).toBe(1)
    await expect(el).toHaveNoViolations()
  })

  it('subscribes and says so', async () => {
    const { el, all, click, type } = await render()
    await type('footer-02-email', 'sam@example.com')
    await click('Subscribe')
    expect(el.querySelector('form')).toBeNull()
    expect(el.querySelector('[role="status"]')!.textContent).toContain('sam@example.com')
    expect(all('nav a').length).toBe(links.length)
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

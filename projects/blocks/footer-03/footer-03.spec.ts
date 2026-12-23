import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { links } from './data'
import { Footer03, meta } from './footer-03'

async function render() {
  const fixture = TestBed.createComponent(Footer03)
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

describe('footer-03', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Footer 03')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('lists the links and goes back to the top', async () => {
    const { all, click } = await render()
    expect(all('nav a').length).toBe(links.length)
    const calls: unknown[] = []
    const scrollTo = window.scrollTo
    window.scrollTo = ((o: unknown) => calls.push(o)) as typeof window.scrollTo
    await click('Back to top')
    window.scrollTo = scrollTo
    expect(calls).toEqual([{ top: 0 }])
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

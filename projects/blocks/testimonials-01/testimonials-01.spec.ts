import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { quotes } from './data'
import { Testimonials01, meta } from './testimonials-01'

async function render() {
  const fixture = TestBed.createComponent(Testimonials01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: Element) => {
    ;(target as HTMLElement).click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}

describe('testimonials-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Testimonials 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('credits each quote to a named person and says the quotes are samples', async () => {
    const { el } = await render()
    const figures = el.querySelectorAll('figure')
    expect(figures.length).toBe(quotes.length)
    expect(figures[0].querySelector('blockquote')!.textContent).toContain(quotes[0].text)
    expect(figures[0].querySelector('figcaption')!.textContent).toContain(quotes[0].name)
    expect(el.textContent).toContain('Sample quotes')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

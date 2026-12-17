import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { questions } from './data'
import { Faq01, meta } from './faq-01'

async function render() {
  const fixture = TestBed.createComponent(Faq01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: Element) => {
    ;(target as HTMLElement).click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}

describe('faq-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('FAQ 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('opens an answer when its question is clicked', async () => {
    const { el, click } = await render()
    const triggers = el.querySelectorAll('[data-slot="accordion-trigger"]')
    expect(triggers.length).toBe(questions.length)
    expect(triggers[0].getAttribute('aria-expanded')).toBe('false')
    await click(triggers[0])
    expect(triggers[0].getAttribute('aria-expanded')).toBe('true')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

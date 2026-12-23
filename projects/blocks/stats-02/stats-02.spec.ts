import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { figures } from './data'
import { Stats02, meta } from './stats-02'

async function render() {
  const fixture = TestBed.createComponent(Stats02)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: Element) => {
    ;(target as HTMLElement).click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}

describe('stats-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Stats 02')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('shows one labelled figure per entry, with its final value for screen readers', async () => {
    const { el } = await render()
    expect(el.querySelectorAll('dt').length).toBe(figures.length)
    const values = [...el.querySelectorAll('dd iv-animated-number .sr-only')].map((n) => n.textContent)
    expect(values).toEqual(['412,600', '38', '99.98', '14'])
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

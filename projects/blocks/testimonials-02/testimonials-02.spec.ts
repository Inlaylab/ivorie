import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { stories } from './data'
import { Testimonials02, meta } from './testimonials-02'

async function render() {
  const fixture = TestBed.createComponent(Testimonials02)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: Element) => {
    ;(target as HTMLElement).click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}

describe('testimonials-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Testimonials 02')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  const shown = (el: HTMLElement) => el.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])')!.textContent!

  it('shows the first person, then the one picked', async () => {
    const { el, click } = await render()
    expect(shown(el)).toContain(stories[0].quote)
    await click(el.querySelectorAll('[role="tab"]')[2])
    expect(shown(el)).toContain(stories[2].quote)
    expect(shown(el)).not.toContain(stories[0].quote)
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

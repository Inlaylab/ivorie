import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Features03, meta } from './features-03'

async function render() {
  const fixture = TestBed.createComponent(Features03)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: HTMLElement) => {
    target.click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}
const text = (e: Element | null | undefined) => e?.textContent?.replace(/\s+/g, ' ').trim() ?? ''

describe('features-03', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Features 03')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('names each feature under the section heading', async () => {
    const { el } = await render()
    expect(el.querySelectorAll('h2').length).toBe(1)
    expect(el.querySelectorAll('h3').length).toBe(6)
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Logos01, meta } from './logos-01'

async function render() {
  const fixture = TestBed.createComponent(Logos01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: HTMLElement) => {
    target.click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}
const text = (e: Element | null | undefined) => e?.textContent?.replace(/\s+/g, ' ').trim() ?? ''

describe('logos-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Logos 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('lists every company once', async () => {
    const { el } = await render()
    expect([...el.querySelectorAll('li')].map(text)).toEqual(['Halvard', 'Quillon', 'Orrery', 'Marrowfield', 'Vantlo', 'Cobalt Yard'])
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

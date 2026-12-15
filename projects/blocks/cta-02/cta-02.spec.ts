import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { included } from './data'
import { Cta02, meta } from './cta-02'

async function render() {
  const fixture = TestBed.createComponent(Cta02)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: Element) => {
    ;(target as HTMLElement).click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}

describe('cta-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('CTA 02')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('says what the trial includes and offers two ways in', async () => {
    const { el } = await render()
    expect(el.querySelectorAll('ul > li').length).toBe(included.length)
    expect([...el.querySelectorAll('a')].map((a) => a.textContent!.trim())).toEqual(['Start the trial', 'Book a call'])
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

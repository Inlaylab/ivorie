import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Logos02, meta } from './logos-02'

async function render() {
  const fixture = TestBed.createComponent(Logos02)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: HTMLElement) => {
    target.click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}
const text = (e: Element | null | undefined) => e?.textContent?.replace(/\s+/g, ' ').trim() ?? ''

describe('logos-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Logos 02')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('scrolls the companies, with a pause button, read once', async () => {
    const { el, click } = await render()
    const marquee = el.querySelector('iv-marquee')!
    expect(marquee.getAttribute('aria-label')).toBe('Companies on Acme')
    const copies = marquee.querySelectorAll('[data-slot="marquee-content"]')
    expect(copies[0].children.length).toBe(8)
    expect(copies[1].getAttribute('aria-hidden')).toBe('true')
    await click(marquee.querySelector<HTMLElement>('[data-slot="marquee-pause"]')!)
    expect(marquee.hasAttribute('data-paused')).toBe(true)
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

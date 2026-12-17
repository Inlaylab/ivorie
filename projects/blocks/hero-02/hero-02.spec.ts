import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Hero02, meta } from './hero-02'

async function render() {
  const fixture = TestBed.createComponent(Hero02)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: HTMLElement) => {
    target.click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}
const text = (e: Element | null | undefined) => e?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
const button = (root: ParentNode, name: string) => [...root.querySelectorAll<HTMLElement>('button, [role="tab"]')].find((b) => text(b) === name)!

describe('hero-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Hero 02')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('shows the product in a browser frame', async () => {
    const { el } = await render()
    expect(el.querySelector('iv-device-frame')!.getAttribute('data-variant')).toBe('browser')
  })

  it('the tabs switch the metric, and the totals add up', async () => {
    const { el, click } = await render()
    const total = () => text(el.querySelector('[role="tabpanel"]:not([hidden]) [data-testid="total"]'))
    expect(total()).toBe('1,174,000')
    await click(button(el, 'Errors'))
    expect(total()).toBe('1,275')
    await click(button(el, 'Latency'))
    expect(total()).toBe('191 ms')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

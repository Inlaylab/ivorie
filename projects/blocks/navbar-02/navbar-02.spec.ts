import { TestBed } from '@angular/core/testing'
import { describe, expect, it, vi } from 'vitest'
import { Navbar02, meta } from './navbar-02'

async function render() {
  const fixture = TestBed.createComponent(Navbar02)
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

describe('navbar-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Navbar 02')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  const sheet = () => document.querySelector<HTMLElement>('[data-slot="sheet-content"]')

  it('the Product button opens a menu of products', async () => {
    const { el, click } = await render()
    await click(button(el, 'Product'))
    expect(button(el, 'Product').getAttribute('aria-expanded')).toBe('true')
    const panel = document.querySelector('[data-slot="navigation-menu-content"]')!
    expect(panel.querySelectorAll('a').length).toBe(4)
    expect(text(panel)).toContain('API gateway')
  })

  it('the phone menu lists the products and the other links, and a link closes it', async () => {
    const { el, click } = await render()
    await click(button(el, 'Menu'))
    expect(sheet()!.querySelectorAll('nav a').length).toBe(7)
    await expect(sheet()!).toHaveNoViolations()
    await click(sheet()!.querySelector<HTMLElement>('nav a')!)
    await vi.waitFor(() => expect(sheet()).toBeNull())
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

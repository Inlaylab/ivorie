import { TestBed } from '@angular/core/testing'
import { describe, expect, it, vi } from 'vitest'
import { Navbar03, meta } from './navbar-03'

async function render() {
  const fixture = TestBed.createComponent(Navbar03)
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

describe('navbar-03', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Navbar 03')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  const sheet = () => document.querySelector<HTMLElement>('[data-slot="sheet-content"]')

  it('marks the link you picked as current', async () => {
    const { el, click } = await render()
    const links = () => [...el.querySelectorAll<HTMLElement>('nav a')]
    const current = () => links().filter((a) => a.hasAttribute('aria-current')).map(text)
    expect(current()).toEqual(['Product'])
    await click(links()[2])
    expect(current()).toEqual(['Pricing'])
  })

  it('the phone menu picks a link and closes', async () => {
    const { el, click } = await render()
    await click(button(el, 'Menu'))
    await expect(sheet()!).toHaveNoViolations()
    await click(sheet()!.querySelectorAll<HTMLElement>('nav a')[1])
    expect(text(el.querySelector('nav a[aria-current]'))).toBe('Docs')
    await vi.waitFor(() => expect(sheet()).toBeNull())
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

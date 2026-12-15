import { TestBed } from '@angular/core/testing'
import { describe, expect, it, vi } from 'vitest'
import { Navbar01, meta } from './navbar-01'

async function render() {
  const fixture = TestBed.createComponent(Navbar01)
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

describe('navbar-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Navbar 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  const labels = ['Product', 'Docs', 'Pricing', 'Changelog']
  const sheet = () => document.querySelector<HTMLElement>('[data-slot="sheet-content"]')

  it('links every page from data.ts', async () => {
    const { el } = await render()
    expect([...el.querySelectorAll('nav a')].map(text)).toEqual(labels)
  })

  it('the Menu button opens a sheet with the links, and a link closes it', async () => {
    const { el, click } = await render()
    await click(button(el, 'Menu'))
    expect([...sheet()!.querySelectorAll('nav a')].map(text)).toEqual(labels)
    await expect(sheet()!).toHaveNoViolations()
    await click(sheet()!.querySelector<HTMLElement>('nav a')!)
    await vi.waitFor(() => expect(sheet()).toBeNull())
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Hero03, meta } from './hero-03'

async function render() {
  const fixture = TestBed.createComponent(Hero03)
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

describe('hero-03', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Hero 03')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('copies the install command of the picked package manager', async () => {
    const written: string[] = []
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => void written.push(t) } })
    const { el, click } = await render()
    const copy = () => el.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden]) [data-slot="copy-button"]')!
    await click(copy())
    await click(button(el, 'pnpm'))
    await click(copy())
    expect(written).toEqual(['npm install --global @acme/cli', 'pnpm add --global @acme/cli'])
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

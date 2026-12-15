import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Code01, meta } from './code-01'

async function render() {
  const fixture = TestBed.createComponent(Code01)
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

describe('code-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Code 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('shows one example per language, each with its own copy button', async () => {
    const written: string[] = []
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => void written.push(t) } })
    const { el, click } = await render()
    const panel = () => el.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])')!
    expect(text(panel())).toContain("from '@acme/sdk'")
    await click(button(el, 'Python'))
    expect(text(panel())).toContain('from acme import Acme')
    await click(panel().querySelector<HTMLElement>('[data-slot="code-block-copy-button"]')!)
    expect(written[0]).toContain('from acme import Acme')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

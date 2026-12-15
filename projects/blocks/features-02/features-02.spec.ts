import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Features02, meta } from './features-02'

async function render() {
  const fixture = TestBed.createComponent(Features02)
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

describe('features-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Features 02')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('filters the log by level', async () => {
    const { el, click } = await render()
    const lines = () => el.querySelectorAll('[data-testid="log"] li').length
    expect(lines()).toBe(5)
    await click(button(el, 'Errors'))
    expect(lines()).toBe(1)
  })

  it('shows and hides a secret', async () => {
    const { el, click } = await render()
    const value = () => text(el.querySelector('[data-testid="secret"]'))
    expect(value()).not.toContain('postgres')
    await click(el.querySelector<HTMLElement>('button[aria-label="Show DATABASE_URL"]')!)
    expect(value()).toContain('postgres')
    await click(el.querySelector<HTMLElement>('button[aria-label="Hide DATABASE_URL"]')!)
    expect(value()).not.toContain('postgres')
  })

  it('shows the latency of the picked region', async () => {
    const { el, click } = await render()
    const latency = () => text(el.querySelector('[data-testid="latency"]'))
    expect(latency()).toBe('34 ms')
    await click(button(el, 'Asia'))
    expect(latency()).toBe('58 ms')
  })

  it('offers the deploy hook to copy', async () => {
    const { el } = await render()
    expect(el.querySelector('[data-slot="copy-button"]')!.getAttribute('aria-label')).toBe('Copy deploy hook')
  })

  it('a second click keeps the picked filter picked', async () => {
    const { el, click } = await render()
    for (const label of ['All', 'Europe']) {
      await click(button(el, label))
      expect(button(el, label).getAttribute('aria-checked'), label).toBe('true')
    }
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

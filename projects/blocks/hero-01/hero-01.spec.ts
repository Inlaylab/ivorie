import { TestBed } from '@angular/core/testing'
import { describe, expect, it, vi } from 'vitest'
import { Hero01, meta } from './hero-01'

async function render() {
  const fixture = TestBed.createComponent(Hero01)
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

describe('hero-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Hero 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  const rows = (el: HTMLElement) => el.querySelectorAll('[data-testid="deploy"]')

  it('filters deploys by environment', async () => {
    const { el, click } = await render()
    expect(text(el.querySelector('h1'))).toBe('Deploy your API and agents from one place')
    expect(rows(el).length).toBe(4)
    await click(button(el, 'Preview'))
    expect(rows(el).length).toBe(2)
  })

  it('Deploy adds a build that goes live', async () => {
    const { el } = await render()
    vi.useFakeTimers()
    try {
      button(el, 'Deploy api').click()
      await vi.advanceTimersByTimeAsync(100)
      expect(rows(el).length).toBe(5)
      expect(text(rows(el)[0])).toContain('Building')
      await vi.advanceTimersByTimeAsync(2500)
      expect(text(rows(el)[0])).toContain('Live')
    } finally {
      vi.useRealTimers()
    }
  })

  it('a second click keeps the picked filter picked', async () => {
    const { el, click } = await render()
    for (const label of ['All']) {
      await click(button(el, label))
      expect(button(el, label).getAttribute('aria-checked'), label).toBe('true')
    }
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

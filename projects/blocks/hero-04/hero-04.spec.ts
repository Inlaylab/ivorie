import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Hero04, meta } from './hero-04'

async function render() {
  const fixture = TestBed.createComponent(Hero04)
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

describe('hero-04', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Hero 04')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('uses one light field, with text on solid cards', async () => {
    const { el } = await render()
    expect(el.querySelectorAll('iv-light-field').length).toBe(1)
    expect(el.querySelector('h1')!.closest('iv-card')).not.toBeNull()
  })

  it('answers the agent request', async () => {
    const { el, click } = await render()
    const state = () => text(el.querySelector('[data-testid="decision"]'))
    expect(state()).toBe('Waiting for your answer.')
    await click(button(el, 'Approve'))
    expect(state()).toBe('Approved. The agent is rolling api back to build 4820.')
    expect(button(el, 'Approve').getAttribute('aria-pressed')).toBe('true')
    await click(button(el, 'Hold'))
    expect(state()).toBe('On hold. Build 4821 stays live.')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

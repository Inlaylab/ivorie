import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Features01, meta } from './features-01'

async function render() {
  const fixture = TestBed.createComponent(Features01)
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

describe('features-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Features 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('rolls back to an earlier build', async () => {
    const { el, click } = await render()
    const live = () => text(el.querySelector('[data-testid="live-build"]'))
    expect(live()).toBe('Build 4821 is live.')
    await click(button(el, 'Roll back to 4820'))
    expect(live()).toBe('Build 4820 is live.')
  })

  it('switches the usage range', async () => {
    const { el, click } = await render()
    const total = () => text(el.querySelector('[data-testid="requests"] .sr-only'))
    expect(total()).toBe('1,174,000')
    await click(button(el, '24 hours'))
    expect(total()).toBe('201,500')
  })

  it('turns agents on and off', async () => {
    const { el, click } = await render()
    const count = () => text(el.querySelector('[data-testid="agents-on"]'))
    expect(count()).toBe('2 of 3 on')
    await click(el.querySelectorAll<HTMLElement>('[role="switch"]')[2])
    expect(count()).toBe('3 of 3 on')
  })

  it('the spend limit moves with the slider', async () => {
    const { el, fixture } = await render()
    const thumb = el.querySelector<HTMLElement>('[role="slider"]')!
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    await fixture.whenStable()
    expect(text(el.querySelector('[data-slot="meter-value"]'))).toBe('$312 of $550')
  })

  it('a second click keeps the picked filter picked', async () => {
    const { el, click } = await render()
    for (const label of ['7 days']) {
      await click(button(el, label))
      expect(button(el, label).getAttribute('aria-checked'), label).toBe('true')
    }
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

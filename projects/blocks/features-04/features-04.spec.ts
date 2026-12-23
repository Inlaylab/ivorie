import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Features04, meta } from './features-04'

async function render() {
  const fixture = TestBed.createComponent(Features04)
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

describe('features-04', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Features 04')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  const panel = (el: HTMLElement) => el.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])')!

  it('the tabs switch between previews, rollbacks and traces', async () => {
    const { el, click } = await render()
    expect(panel(el).querySelectorAll('[data-slot="copy-button"]').length).toBe(3)
    await click(button(el, 'Traces'))
    expect(panel(el).querySelector('iv-trace-waterfall')).not.toBeNull()
  })

  it('rolls back from the history', async () => {
    const { el, click } = await render()
    await click(button(el, 'Rollbacks'))
    await click(button(panel(el), 'Roll back to 4820'))
    expect(text(panel(el).querySelector('[data-testid="live-build"]'))).toBe('Build 4820 is live.')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})

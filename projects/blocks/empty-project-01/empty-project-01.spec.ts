import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { steps } from './data'
import { EmptyProject01, meta } from './empty-project-01'

async function render() {
  const fixture = TestBed.createComponent(EmptyProject01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (selector: string) => {
    el.querySelector<HTMLElement>(selector)!.click()
    await fixture.whenStable()
  }
  return { el, click }
}

describe('empty-project-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Empty Project 01')
    expect(meta.category).toBe('errors')
  })

  it('shows each step with a command to copy', async () => {
    const { el } = await render()
    expect(el.querySelector('iv-empty h1')!.textContent).toContain('no deploys yet')
    expect(el.querySelectorAll('ol > li').length).toBe(steps.length)
    const copies = [...el.querySelectorAll('button[ivCopyButton]')].map((b) => b.getAttribute('aria-label'))
    expect(copies).toEqual(steps.map((s) => `Copy command: ${s.title}`))
  })

  it('deploys a starter, and the deploy can be cancelled', async () => {
    const { el, click } = await render()
    await click('[data-starter]')
    expect(el.querySelector('h1')!.textContent).toContain('First deploy queued')
    expect(document.activeElement).toBe(el.querySelector('h1'))
    await click('[data-cancel]')
    expect(el.querySelector('h1')!.textContent).toContain('no deploys yet')
  })

  it('has no axe violations', async () => {
    const { el, click } = await render()
    await expect(el).toHaveNoViolations()
    await click('[data-starter]')
    await expect(el).toHaveNoViolations()
  })
})

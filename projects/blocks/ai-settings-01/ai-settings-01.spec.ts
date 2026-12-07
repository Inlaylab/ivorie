import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { AiSettings01, meta } from './ai-settings-01'
import { usage } from './data'

async function render() {
  const fixture = TestBed.createComponent(AiSettings01)
  await fixture.whenStable()
  return { fixture, el: fixture.nativeElement as HTMLElement }
}

describe('ai-settings-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title.length).toBeGreaterThan(3)
    expect(meta.description.length).toBeGreaterThan(10)
    expect(meta.category).toBe('ai')
  })

  it('saves the form and shows the usage meters', async () => {
    const { el, fixture } = await render()
    expect(el.querySelectorAll('[role="meter"]').length).toBe(usage.length)
    el.querySelector('form')!.dispatchEvent(new Event('submit'))
    await fixture.whenStable()
    expect(el.querySelector('[role="status"]')!.textContent).toBe('Saved')
  })

  it('shows a label for the default model', async () => {
    const { el } = await render()
    expect(el.querySelector('form')!.textContent).toContain('Default model')
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})

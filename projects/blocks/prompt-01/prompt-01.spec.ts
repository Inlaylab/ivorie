import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Prompt01, meta } from './prompt-01'
import { suggestions } from './data'

async function render() {
  const fixture = TestBed.createComponent(Prompt01)
  await fixture.whenStable()
  return { fixture, el: fixture.nativeElement as HTMLElement }
}

describe('prompt-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title.length).toBeGreaterThan(3)
    expect(meta.description.length).toBeGreaterThan(10)
    expect(meta.category).toBe('ai')
  })

  it('a suggestion fills the field', async () => {
    const { el, fixture } = await render()
    ;(el.querySelector('[data-slot="suggestion"]') as HTMLButtonElement).click()
    await fixture.whenStable()
    expect(el.querySelector('textarea')!.value).toBe(suggestions[0])
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})

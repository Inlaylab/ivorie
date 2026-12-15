import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Answer01, meta } from './answer-01'
import { answer, sources } from './data'

async function render() {
  const fixture = TestBed.createComponent(Answer01)
  await fixture.whenStable()
  return { fixture, el: fixture.nativeElement as HTMLElement }
}

describe('answer-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title.length).toBeGreaterThan(3)
    expect(meta.description.length).toBeGreaterThan(10)
    expect(meta.category).toBe('ai')
  })

  it('cites a source after each paragraph and lists them all', async () => {
    const { el } = await render()
    expect(el.querySelectorAll('[data-slot="citation"]').length).toBe(answer.length)
    expect(el.querySelectorAll('[data-slot="sources"] li').length).toBe(sources.length)
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})

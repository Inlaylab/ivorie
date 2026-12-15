import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { AgentRun01, meta } from './agent-run-01'
import { spans, steps } from './data'

async function render() {
  const fixture = TestBed.createComponent(AgentRun01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (selector: string) => {
    el.querySelector<HTMLElement>(selector)!.click()
    await fixture.whenStable()
  }
  const row = (id: string) => `[data-slot="trace-waterfall-row"][data-id="${id}"]`
  const step = (id: string) => `button[data-step="${id}"]`
  const pressed = () => [...el.querySelectorAll('button[data-step][aria-pressed="true"]')].map((b) => b.getAttribute('data-step'))
  const detail = () => el.querySelector('[data-testid="detail"]')!
  return { el, click, row, step, pressed, detail }
}

describe('agent-run-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Agent run 01')
    expect(meta.description.length).toBeGreaterThan(10)
    expect(meta.category).toBe('ai')
  })

  it('draws a node per step and a row per span, with the parts adding up', async () => {
    const { el } = await render()
    expect(el.querySelectorAll('[data-slot="flow-node"]').length).toBe(steps.length)
    expect(el.querySelectorAll('[data-slot="trace-waterfall-row"]').length).toBe(spans.length)
    for (const span of spans.filter((s) => s.parentId)) {
      const parent = spans.find((s) => s.id === span.parentId)!
      expect(span.start).toBeGreaterThanOrEqual(parent.start)
      expect(span.start + span.duration).toBeLessThanOrEqual(parent.start + parent.duration)
    }
  })

  it('selecting a step selects its span, and a child span highlights its step', async () => {
    const { el, click, row, step, pressed, detail } = await render()
    await click(step('logs'))
    expect(el.querySelector(row('logs'))!.getAttribute('aria-selected')).toBe('true')
    expect(pressed()).toEqual(['logs'])
    await click(row('search-1'))
    expect(pressed()).toEqual(['docs'])
    expect(detail().querySelector('h2')!.textContent).toContain('search_docs')
    expect(detail().querySelector('[data-slot="json-viewer"]')!.textContent).toContain('timeout')
  })

  it('selecting a step opens the closed parents of its span', async () => {
    const { el, click, row, step } = await render()
    await click(`${row('run')} [data-slot="trace-waterfall-toggle"]`)
    expect(el.querySelector(row('draft'))).toBeNull()
    await click(step('draft'))
    expect(el.querySelector(row('draft'))!.getAttribute('aria-selected')).toBe('true')
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})

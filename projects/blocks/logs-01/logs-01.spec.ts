import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { logs } from './data'
import { Logs01, meta } from './logs-01'

async function render() {
  const fixture = TestBed.createComponent(Logs01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const rows = () => [...el.querySelectorAll('tbody tr[aria-rowindex]')]
  const rowCount = () => el.querySelector('table')!.getAttribute('aria-rowcount')
  const click = async (selector: string) => {
    el.querySelector<HTMLElement>(selector)!.click()
    await fixture.whenStable()
  }
  return { fixture, el, rows, rowCount, click }
}

describe('logs-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Logs 01')
    expect(meta.category).toBe('tables')
  })

  it('renders only a window of thousands of rows', async () => {
    const { el, rows, rowCount } = await render()
    expect(logs.length).toBeGreaterThan(2000)
    expect(rows().length).toBeGreaterThan(5)
    expect(rows().length).toBeLessThan(40)
    expect(rowCount()).toBe(String(logs.length + 1))
    expect(el.querySelector('[data-testid="count"]')!.textContent).toContain(logs.length.toLocaleString('en-US'))
  })

  it('the level filter keeps only the pressed levels', async () => {
    const { rows, rowCount, click } = await render()
    await click('button[value="error"]')
    expect(rowCount()).toBe(String(logs.filter((l) => l.level === 'error').length + 1))
    expect(rows().every((r) => r.textContent!.includes('error'))).toBe(true)
    await click('button[value="error"]')
    expect(rowCount()).toBe(String(logs.length + 1))
  })

  it('a row opens its record in the detail panel, and close removes it', async () => {
    const { el, click } = await render()
    expect(el.querySelector('iv-json-viewer')).toBeNull()
    await click(`[aria-label="Open request ${logs[0].id}"]`)
    const panel = el.querySelector('[data-testid="detail"]')!
    expect(panel.querySelector('iv-json-viewer')!.textContent).toContain(logs[0].id)
    expect(document.activeElement).toBe(panel.querySelector('h2'))
    await click('[aria-label="Close details"]')
    expect(el.querySelector('iv-json-viewer')).toBeNull()
    expect(document.activeElement!.getAttribute('aria-label')).toBe(`Open request ${logs[0].id}`)
  })

  it('has no axe violations', async () => {
    const { el, click } = await render()
    await click(`[aria-label="Open request ${logs[0].id}"]`)
    await expect(el).toHaveNoViolations()
  })
})

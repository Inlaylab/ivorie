import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IV_CHART_IMPORTS, IvHeatmapDay, IvHeatmapRow } from '@inlaylab/ivorie/chart'

// 2026-02-25 is a Wednesday; the range crosses into March.
const DAYS: IvHeatmapDay[] = [
  { date: '2026-02-25', value: 1 },
  { date: '2026-03-04', value: 8 },
  { date: new Date(2026, 2, 17), value: 4 },
  { date: 'not a date', value: 99 },
]

const ROWS: IvHeatmapRow[] = [
  { label: 'January', values: [100, 62, 41] },
  { label: 'February', values: [100, 58] },
]

@Component({
  imports: [IV_CHART_IMPORTS],
  template: `<iv-heatmap aria-label="Builds per day" [data]="data()" />`,
})
class Calendar {
  readonly data = signal(DAYS)
}

@Component({
  imports: [IV_CHART_IMPORTS],
  template: `<iv-heatmap mode="cohort" [rows]="rows" [columns]="['Week 0', 'Week 1', 'Week 2']" [formatter]="percent" max="100" />`,
})
class Cohort {
  readonly rows = ROWS
  readonly percent = (v: number) => `${v}%`
}

async function render<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const cells = () => [...el.querySelectorAll<HTMLElement>('[data-slot="heatmap-cell"]')]
  const byLabel = (label: string) => el.querySelector<HTMLElement>(`[aria-label="${label}"]`)!
  const tip = () => el.querySelector('[data-slot="heatmap-tooltip"]')?.textContent?.trim()
  return { el, cells, byLabel, tip, host: fixture.componentInstance, settle: () => fixture.whenStable() }
}

const key = (el: Element, k: string) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }))

describe('IvHeatmap calendar', () => {
  it('is a named grid of week columns and weekday rows, one cell per day in range', async () => {
    const { el, cells, byLabel } = await render(Calendar)
    expect(el.querySelector('table')!.getAttribute('role')).toBe('grid')
    expect(el.querySelector('table')!.getAttribute('aria-label')).toBe('Builds per day')
    expect(el.querySelectorAll('tbody tr').length).toBe(7)
    expect(cells().length).toBe(21) // Feb 25 to Mar 17
    expect(byLabel('Mar 4, 2026: 8')).not.toBeNull()
    expect(byLabel('Mar 5, 2026: 0')).not.toBeNull()
  })

  it('labels months over their weeks and mixes levels against the largest value', async () => {
    const { el, byLabel } = await render(Calendar)
    const months = [...el.querySelectorAll('thead th')].map((th) => [th.textContent!.trim(), th.getAttribute('colspan')])
    expect(months).toEqual([['Feb', '1'], ['Mar', '3']])
    expect(byLabel('Mar 4, 2026: 8').getAttribute('data-level')).toBe('4')
    expect(byLabel('Mar 17, 2026: 4').getAttribute('data-level')).toBe('2')
    expect(byLabel('Feb 25, 2026: 1').getAttribute('data-level')).toBe('1')
    expect(byLabel('Mar 5, 2026: 0').getAttribute('data-level')).toBe('0')
  })

  it('shows a tooltip on hover and focus, and Escape hides it', async () => {
    const { byLabel, tip, settle } = await render(Calendar)
    const cell = byLabel('Mar 4, 2026: 8')
    cell.dispatchEvent(new Event('pointerenter'))
    await settle()
    expect(tip()).toBe('Mar 4, 2026: 8')
    cell.dispatchEvent(new Event('pointerleave'))
    await settle()
    expect(tip()).toBeUndefined()
    cell.focus()
    await settle()
    expect(tip()).toBe('Mar 4, 2026: 8')
    key(cell, 'Escape')
    await settle()
    expect(tip()).toBeUndefined()
  })

  it('is one tab stop; arrows move by day and by week', async () => {
    const { cells, byLabel, settle } = await render(Calendar)
    const stops = () => cells().filter((c) => c.getAttribute('tabindex') === '0')
    expect(stops()).toEqual([byLabel('Mar 17, 2026: 4')])
    stops()[0].focus()
    key(document.activeElement!, 'ArrowLeft')
    expect(document.activeElement).toBe(byLabel('Mar 10, 2026: 0'))
    key(document.activeElement!, 'ArrowUp')
    expect(document.activeElement).toBe(byLabel('Mar 9, 2026: 0'))
    key(document.activeElement!, 'Home')
    expect(document.activeElement).toBe(byLabel('Mar 2, 2026: 0'))
    key(document.activeElement!, 'ArrowLeft') // Monday Feb 23 is before the range
    expect(document.activeElement).toBe(byLabel('Mar 2, 2026: 0'))
    await settle()
    expect(stops()).toEqual([byLabel('Mar 2, 2026: 0')])
  })

  it('draws nothing without data', async () => {
    const { host, cells, settle } = await render(Calendar)
    host.data.set([])
    await settle()
    expect(cells()).toEqual([])
  })

  it('has no axe violations', async () => {
    const { el } = await render(Calendar)
    await expect(el).toHaveNoViolations()
  })
})

describe('IvHeatmap cohort', () => {
  it('shows each value under row and column headers, and no cell for a missing value', async () => {
    const { el, cells } = await render(Cohort)
    expect([...el.querySelectorAll('thead th')].map((t) => t.textContent!.trim())).toEqual(['Week 0', 'Week 1', 'Week 2'])
    expect([...el.querySelectorAll('tbody th')].map((t) => t.textContent!.trim())).toEqual(['January', 'February'])
    expect(cells().map((c) => c.textContent!.trim())).toEqual(['100%', '62%', '41%', '100%', '58%'])
    expect(cells().map((c) => c.getAttribute('data-level'))).toEqual(['4', '3', '2', '4', '3'])
    expect(el.querySelector('table')!.getAttribute('aria-label')).toBe('Cohorts')
  })

  it('names the row and column in the tooltip', async () => {
    const { cells, tip, settle } = await render(Cohort)
    cells()[1].focus()
    await settle()
    expect(tip()).toBe('January, Week 1: 62%')
  })

  it('has no axe violations', async () => {
    const { el } = await render(Cohort)
    await expect(el).toHaveNoViolations()
  })
})

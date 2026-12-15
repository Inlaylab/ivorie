import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { invoices } from './data'
import { Invoices01, meta } from './invoices-01'

async function render() {
  const fixture = TestBed.createComponent(Invoices01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const rows = () => [...el.querySelectorAll('tbody tr')]
  const click = async (selector: string) => {
    el.querySelector<HTMLElement>(selector)!.click()
    await fixture.whenStable()
  }
  const total = (name: string) => el.querySelector(`[data-total="${name}"]`)!.textContent!.trim()
  return { fixture, el, rows, click, total }
}

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2 })
const sum = (status?: string) => invoices.filter((i) => !status || i.status === status).reduce((s, i) => s + i.amount, 0)

describe('invoices-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Invoices 01')
    expect(meta.category).toBe('tables')
  })

  it('totals add up per status', async () => {
    const { total } = await render()
    expect(total('Paid')).toBe(money(sum('Paid')))
    expect(total('Open')).toBe(money(sum('Open')))
    expect(total('Overdue')).toBe(money(sum('Overdue')))
    expect(total('shown')).toBe(money(sum()))
  })

  it('sorts by amount and pages', async () => {
    const { el, rows, click } = await render()
    expect(rows().length).toBe(8)
    await click('th[ivDataTableSort="amount"] button')
    const lowest = Math.min(...invoices.map((i) => i.amount))
    expect(rows()[0].textContent).toContain(money(lowest))
    await click('button[aria-label="Go to next page"]')
    expect(el.querySelector('[data-slot="data-table-page"]')!.textContent!.trim()).toBe('Page 2 of 3')
  })

  it('filters by status and mark paid moves the money', async () => {
    const { el, rows, click, total, fixture } = await render()
    const select = el.querySelector<HTMLSelectElement>('#invoices-01-status')!
    select.value = 'Overdue'
    select.dispatchEvent(new Event('change'))
    await fixture.whenStable()
    const overdue = invoices.filter((i) => i.status === 'Overdue')
    expect(rows().length).toBe(overdue.length)
    expect(total('shown')).toBe(money(sum('Overdue')))
    await click(`[aria-label="Mark ${overdue[0].id} as paid"]`)
    expect(rows().length).toBe(overdue.length - 1)
    expect(total('Paid')).toBe(money(sum('Paid') + overdue[0].amount))
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})

import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Billing01, meta } from './billing-01'
import { account, invoices } from './data'

async function render() {
  const fixture = TestBed.createComponent(Billing01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const settle = () => fixture.whenStable()
  const button = (name: string) => [...el.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent!.trim() === name)!
  const text = (id: string) => el.querySelector(`[data-testid="${id}"]`)!.textContent!.trim()
  const rows = () => el.querySelectorAll('tbody tr')
  const typeLimit = async (value: string) => {
    const input = el.querySelector<HTMLInputElement>('input[role="spinbutton"]')!
    input.value = value
    input.dispatchEvent(new Event('input'))
    input.dispatchEvent(new Event('blur'))
    await settle()
  }
  const meter = () => el.querySelector('[role="meter"]')!
  return { el, settle, button, text, rows, typeLimit, meter }
}

describe('billing-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Billing 01')
    expect(meta.description.length).toBeGreaterThan(10)
    expect(meta.category).toBe('settings')
  })

  it('shows the balance, the spend against the limit and the invoices', async () => {
    const { text, rows, meter } = await render()
    expect(text('balance')).toBe('$187.60')
    expect(meter().getAttribute('aria-valuetext')).toBe('$312.40 of $500.00')
    expect(rows().length).toBe(invoices.length)
  })

  it('the limit label points at the field', async () => {
    const { el } = await render()
    const label = el.querySelector<HTMLLabelElement>('label[for="billing-01-limit"]')!
    expect(label.control).toBe(el.querySelector('input[role="spinbutton"]'))
  })

  it('adding credits raises the balance and adds an invoice', async () => {
    const { settle, button, text, rows } = await render()
    button('Add credits').click()
    await settle()
    expect(text('balance')).toBe('$287.60')
    expect(rows().length).toBe(invoices.length + 1)
    expect(rows()[0].textContent).toContain('$100.00')
  })

  it('a new limit counts after Save, and the slider follows the field', async () => {
    const { el, settle, button, typeLimit, meter } = await render()
    expect(button('Save limit').disabled).toBe(true)
    await typeLimit('300')
    expect(el.querySelector('[role="slider"]')!.getAttribute('aria-valuenow')).toBe('300')
    expect(meter().getAttribute('aria-valuemax')).toBe(String(account.limit))
    button('Save limit').click()
    await settle()
    expect(meter().getAttribute('aria-valuetext')).toBe('$312.40 of $300.00')
    expect(el.textContent).toContain('API requests are paused')
    el.querySelector<HTMLButtonElement>('#billing-01-pause')!.click()
    await settle()
    expect(el.textContent).not.toContain('API requests are paused')
  })

  it('each invoice downloads as CSV', async () => {
    const { rows } = await render()
    const link = rows()[0].querySelector('a')!
    expect(link.getAttribute('download')).toBe(`${invoices[0].id}.csv`)
    expect(link.getAttribute('href')).toMatch(/^data:text\/csv/)
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})

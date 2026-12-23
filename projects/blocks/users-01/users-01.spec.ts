import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { members } from './data'
import { Users01, meta } from './users-01'

async function render() {
  const fixture = TestBed.createComponent(Users01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const rows = () => [...el.querySelectorAll('tbody tr')]
  const click = async (node: Element | null | undefined) => {
    ;(node as HTMLElement).click()
    await fixture.whenStable()
  }
  const byText = (selector: string, text: string) =>
    [...document.querySelectorAll(selector)].find((n) => n.textContent!.trim() === text)
  return { fixture, el, rows, click, byText }
}

describe('users-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Users 01')
    expect(meta.category).toBe('tables')
  })

  it('shows the first page of members', async () => {
    const { rows } = await render()
    expect(members.length).toBeGreaterThan(10)
    expect(rows().length).toBe(10)
    expect(rows()[0].textContent).toContain('Ana Ruiz')
  })

  it('a filter narrows the rows and drops the selection', async () => {
    const { el, rows, click, byText } = await render()
    await click(el.querySelector('[aria-label="Select Ana Ruiz"]'))
    await click(el.querySelector('[data-filters-add]'))
    await click(byText('[role="menuitem"]', 'Role'))
    await click(byText('label', 'Admin')!.querySelector('[role="checkbox"]'))
    expect(rows().length).toBe(members.filter((m) => m.role === 'Admin').length)
    expect(el.querySelector('[data-slot="action-bar-bar"]')).toBeNull()
  })

  it('selected rows show the action bar, and suspend and reactivate change them', async () => {
    const { el, rows, click, byText } = await render()
    await click(el.querySelector('[aria-label="Select Ben Okafor"]'))
    expect(el.querySelector('[data-slot="action-bar-bar"]')!.textContent).toContain('1 selected')
    await click(byText('[data-slot="action-bar-bar"] button', 'Suspend'))
    expect(rows()[1].textContent).toContain('Suspended')
    expect(el.querySelector('[data-slot="action-bar-bar"]')).toBeNull()
    await click(el.querySelector('[aria-label="Select Ben Okafor"]'))
    await click(byText('[data-slot="action-bar-bar"] button', 'Reactivate'))
    expect(rows()[1].textContent).toContain('Active')
  })

  it('has no axe violations', async () => {
    const { el, click } = await render()
    await click(el.querySelector('[aria-label="Select Ana Ruiz"]'))
    await expect(el).toHaveNoViolations()
  })
})

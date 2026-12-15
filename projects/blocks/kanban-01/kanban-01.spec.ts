import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { board } from './data'
import { Kanban01, meta } from './kanban-01'

async function render() {
  const fixture = TestBed.createComponent(Kanban01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const columns = () => [...el.querySelectorAll('[data-slot="kanban-column"]')]
  const cards = (i: number) => [...columns()[i].querySelectorAll('[data-slot="kanban-card"]')]
  return { fixture, el, columns, cards }
}

describe('kanban-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Kanban 01')
    expect(meta.category).toBe('boards')
  })

  it('renders the columns with named assignee avatars', async () => {
    const { columns, cards } = await render()
    expect(columns().length).toBe(board.length)
    expect(cards(0).length).toBe(board[0].items.length)
    expect(cards(0)[0].querySelector('[data-slot="avatar"]')).toBeTruthy()
    expect(cards(0)[0].textContent).toContain(board[0].items[0].assignee)
  })

  it('adds a card to the backlog and ignores an empty title', async () => {
    const { el, cards, fixture } = await render()
    const submit = async () => {
      el.querySelector<HTMLButtonElement>('form button[type="submit"]')!.click()
      await fixture.whenStable()
    }
    await submit()
    expect(cards(0).length).toBe(board[0].items.length)

    const input = el.querySelector<HTMLInputElement>('#kanban-01-title')!
    input.value = 'Add rollback to agent runs'
    input.dispatchEvent(new Event('input'))
    const select = el.querySelector<HTMLSelectElement>('#kanban-01-assignee')!
    select.value = 'Mei Lin'
    select.dispatchEvent(new Event('change'))
    await fixture.whenStable()
    await submit()
    expect(cards(0).length).toBe(board[0].items.length + 1)
    const added = cards(0).at(-1)!
    expect(added.textContent).toContain('Add rollback to agent runs')
    expect(added.textContent).toContain('Mei Lin')
    expect(input.value).toBe('')
  })

  it('a keyboard move takes a card to the next column', async () => {
    const { cards, fixture } = await render()
    const grabbed = cards(0)[0].querySelector<HTMLButtonElement>('[data-slot="kanban-handle"]')!
    grabbed.focus()
    grabbed.click()
    await fixture.whenStable()
    grabbed.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    await fixture.whenStable()
    expect(cards(0).length).toBe(board[0].items.length - 1)
    expect(cards(1).length).toBe(board[1].items.length + 1)
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})

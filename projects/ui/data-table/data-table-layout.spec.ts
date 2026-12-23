import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  IV_DATA_TABLE_IMPORTS,
  IvColumnDef,
  ivColumnSizing,
  ivSort,
  ivVirtualRows,
} from '@inlaylab/ivorie/data-table'

const NUMBERS = Array.from({ length: 10_000 }, (_, i) => i)

interface Row {
  id: string
  name: string
}

const COLUMNS: IvColumnDef<Row>[] = [
  { id: 'id', header: 'Run', width: 100, pinned: 'left', accessor: (r) => r.id },
  { id: 'name', header: 'Name', width: 200, minWidth: 120, accessor: (r) => r.name },
  { id: 'note', header: 'Note' },
  { id: 'actions', header: 'Actions', width: 80, pinned: 'right' },
]

describe('ivVirtualRows', () => {
  const make = () => ivVirtualRows(signal(NUMBERS), { rowHeight: 40, overscan: 2, viewportHeight: 400 })

  it('renders only the rows in view plus overscan, with spacers for the rest', () => {
    const v = make()
    expect(v.start()).toBe(0)
    expect(v.rows().length).toBe(13)
    expect(v.before()).toBe(0)
    expect(v.after()).toBe((10_000 - 13) * 40)
    expect(v.rowCount()).toBe(10_000)
  })

  it('moves the window with the scroll position and keeps the total height', () => {
    const v = make()
    v.scrollTop.set(4000)
    expect(v.start()).toBe(98)
    expect(v.rows()[0]).toBe(98)
    expect(v.before() + v.rows().length * 40 + v.after()).toBe(400_000)
  })

  it('keeps the same rows array while a scroll stays inside one row', () => {
    const v = make()
    v.scrollTop.set(4000)
    const rows = v.rows()
    v.scrollTop.set(4010)
    expect(v.rows()).toBe(rows)
  })

  it('shows the last rows when the data shrinks under the scroll position', () => {
    const data = signal(NUMBERS)
    const v = ivVirtualRows(data, { rowHeight: 40, overscan: 2, viewportHeight: 400 })
    v.scrollTop.set(399_000)
    data.set(NUMBERS.slice(0, 30))
    expect(v.rows().at(-1)).toBe(29)
    expect(v.after()).toBe(0)
    data.set([])
    expect(v.rows()).toEqual([])
    expect(v.before() + v.after()).toBe(0)
  })
})

describe('ivColumnSizing', () => {
  it('orders pinned columns to the edges and gives sticky offsets', () => {
    const s = ivColumnSizing(signal(COLUMNS))
    s.pin('note', 'left')
    s.pin('name', 'right')
    expect(s.columns().map((c) => c.id)).toEqual(['id', 'note', 'name', 'actions'])
    expect([s.offset('id'), s.offset('note')]).toEqual([0, 100])
    expect([s.offset('actions'), s.offset('name')]).toEqual([0, 80])
    s.pin('id', null)
    expect(s.pinnedSide('id')).toBeNull()
    expect(s.offset('note')).toBe(0)
  })

  it('clamps widths to the min and max, and reset goes back to the column width', () => {
    const s = ivColumnSizing(signal(COLUMNS), { defaultWidth: 150, minWidth: 60, maxWidth: 500 })
    expect(s.width('note')).toBe(150)
    s.resize('name', 10)
    expect(s.width('name')).toBe(120)
    s.resize('note', 10)
    expect(s.width('note')).toBe(60)
    s.resize('note', 9000)
    expect(s.width('note')).toBe(500)
    s.reset('note')
    expect(s.width('note')).toBe(150)
    expect(s.totalWidth()).toBe(100 + 120 + 150 + 80)
  })

  it('a hidden column adds no offset', () => {
    const columns = signal(COLUMNS)
    const s = ivColumnSizing(columns)
    s.pin('name', 'left')
    expect(s.offset('name')).toBe(100)
    columns.set(COLUMNS.slice(1))
    expect(s.offset('name')).toBe(0)
  })
})

@Component({
  imports: [IV_DATA_TABLE_IMPORTS],
  template: `
    <iv-table ivDataTableVirtual [virtual]="virtual" [ivDataTableSizing]="sizing">
      <thead ivTableHeader ivDataTableStickyHeader>
        <tr ivTableRow>
          <th ivDataTableSort="id" [sort]="sort" ivDataTableColumn="id" [sizing]="sizing">
            Run
            <span ivDataTableResize="id" [sizing]="sizing"></span>
          </th>
          <th ivTableHead ivDataTableColumn="name" [sizing]="sizing">
            Name
            <span ivDataTableResize="name" [sizing]="sizing"></span>
          </th>
          <th ivTableHead ivDataTableColumn="actions" [sizing]="sizing">
            Actions
            <span ivDataTableResize="actions" [sizing]="sizing"></span>
          </th>
        </tr>
      </thead>
      <tbody ivTableBody>
        <tr [ivDataTableSpacer]="virtual.before()"></tr>
        @for (row of virtual.rows(); track row.id) {
          <tr ivTableRow [ivDataTableVirtualRow]="$index" [virtual]="virtual">
            <td ivTableCell ivDataTableColumn="id" [sizing]="sizing">{{ row.id }}</td>
            <td ivTableCell ivDataTableColumn="name" [sizing]="sizing">{{ row.name }}</td>
            <td ivTableCell ivDataTableColumn="actions" [sizing]="sizing">Open</td>
          </tr>
        }
        <tr [ivDataTableSpacer]="virtual.after()"></tr>
      </tbody>
    </iv-table>
  `,
})
class Host {
  readonly data = signal<Row[]>(NUMBERS.map((i) => ({ id: `r${i}`, name: `Run ${i}` })))
  readonly sort = ivSort(this.data, { columns: COLUMNS })
  readonly virtual = ivVirtualRows(this.sort.rows, { rowHeight: 40, overscan: 2, viewportHeight: 400 })
  readonly sizing = ivColumnSizing(signal([COLUMNS[0], COLUMNS[1], COLUMNS[3]]))
}

async function render() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const box = el.querySelector<HTMLElement>('iv-table')!
  const handle = (id: string) => el.querySelector<HTMLElement>(`[data-slot="data-table-resize"][data-column="${id}"]`)!
  const cell = (id: string, tag = 'th') => el.querySelector<HTMLElement>(`${tag}[data-column="${id}"]`)!
  const settle = () => fixture.whenStable()
  return { el, box, handle, cell, settle, host: fixture.componentInstance }
}

const key = (el: HTMLElement, k: string, shiftKey = false) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key: k, shiftKey, bubbles: true, cancelable: true }))
const pointer = (el: HTMLElement, type: string, clientX: number) =>
  el.dispatchEvent(Object.assign(new MouseEvent(type, { clientX, bubbles: true, cancelable: true, button: 0 }), { pointerId: 1 }))

describe('virtual rows in a table', () => {
  it('keeps aria-rowcount and aria-rowindex right while scrolling', async () => {
    const { el, box, settle } = await render()
    expect(el.querySelector('table')!.getAttribute('aria-rowcount')).toBe('10001')
    const rows = () => el.querySelectorAll<HTMLElement>('tbody tr[aria-rowindex]')
    expect(rows().length).toBe(13)
    expect(rows()[0].getAttribute('aria-rowindex')).toBe('2')
    expect(rows()[0].style.height).toBe('40px')
    Object.defineProperty(box, 'scrollTop', { value: 4000, configurable: true })
    box.dispatchEvent(new Event('scroll'))
    await settle()
    expect(rows()[0].getAttribute('aria-rowindex')).toBe('100')
    expect(rows()[0].textContent).toContain('r98')
    const spacer = el.querySelector('tbody tr')!
    expect(spacer.getAttribute('aria-hidden')).toBe('true')
    expect(spacer.querySelector('td')!.style.height).toBe(`${98 * 40}px`)
  })

  it('the scroll box is a tab stop, so the keyboard can scroll it', async () => {
    const { box } = await render()
    expect(box.getAttribute('tabindex')).toBe('0')
  })
})

describe('pinned, sized and sticky columns', () => {
  it('sets widths and sticky offsets on head and body cells', async () => {
    const { el, box, cell } = await render()
    expect(box.style.getPropertyValue('--iv-table-width')).toBe('380px')
    expect(cell('id').style.position).toBe('sticky')
    expect(cell('id').style.left).toBe('0px')
    expect(cell('id').style.width).toBe('100px')
    expect(cell('id', 'td').getAttribute('data-pinned')).toBe('left')
    expect(cell('actions').style.right).toBe('0px')
    expect(cell('name').getAttribute('data-pinned')).toBeNull()
    expect(el.querySelector('thead')!.classList).toContain('sticky')
  })

  it('the resize handle is a labelled separator outside the sort button', async () => {
    const { handle } = await render()
    const sep = handle('id')
    expect(sep.getAttribute('role')).toBe('separator')
    expect(sep.getAttribute('tabindex')).toBe('0')
    expect(sep.getAttribute('aria-label')).toBe('Resize Run column')
    expect(sep.getAttribute('aria-orientation')).toBe('vertical')
    expect(sep.getAttribute('aria-valuenow')).toBe('100')
    expect(sep.getAttribute('aria-valuemin')).toBe('60')
    expect(sep.getAttribute('aria-valuemax')).toBe('800')
    expect(sep.closest('button')).toBeNull()
  })

  it('arrows, Home, End and Enter resize from the keyboard', async () => {
    const { handle, host, settle } = await render()
    const sep = handle('name')
    key(sep, 'ArrowRight')
    expect(host.sizing.width('name')).toBe(210)
    key(sep, 'ArrowLeft', true)
    expect(host.sizing.width('name')).toBe(160)
    key(sep, 'Home')
    expect(host.sizing.width('name')).toBe(120)
    key(sep, 'End')
    await settle()
    expect(sep.getAttribute('aria-valuenow')).toBe('800')
    key(sep, 'Enter')
    expect(host.sizing.width('name')).toBe(200)
  })

  it('a pointer drag resizes, and stops on release', async () => {
    const { handle, host } = await render()
    const sep = handle('name')
    pointer(sep, 'pointerdown', 300)
    pointer(sep, 'pointermove', 340)
    expect(host.sizing.width('name')).toBe(240)
    pointer(sep, 'pointerup', 340)
    pointer(sep, 'pointermove', 500)
    expect(host.sizing.width('name')).toBe(240)
  })

  it('a right pinned column grows when its handle moves left', async () => {
    const { handle, host } = await render()
    const sep = handle('actions')
    expect(sep.getAttribute('data-side')).toBe('left')
    key(sep, 'ArrowLeft')
    expect(host.sizing.width('actions')).toBe(90)
    pointer(sep, 'pointerdown', 300)
    pointer(sep, 'pointermove', 280)
    expect(host.sizing.width('actions')).toBe(110)
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})

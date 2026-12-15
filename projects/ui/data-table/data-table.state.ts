import { Signal, WritableSignal, computed, linkedSignal, signal } from '@angular/core'

// Standalone features. Each takes rows (sizing takes columns) and returns its state plus the next input,
// so they chain in any order or stand alone. `manual: true` keeps the state but passes rows through
// unchanged (server mode). Plain functions and signals: no DI, safe on the server.

export interface IvColumnDef<T> {
  id: string
  header: string
  accessor?: (row: T) => unknown
  sortable?: boolean
  sortFn?: (a: T, b: T) => number
  filterFn?: (row: T, value: unknown) => boolean
  hideable?: boolean
  /** Column width in px, read by `ivColumnSizing`. */
  width?: number
  /** The smallest width a resize can reach, in px. */
  minWidth?: number
  /** Keeps the column at this edge, read by `ivColumnSizing`. */
  pinned?: IvPinSide
}

export type IvPinSide = 'left' | 'right'

export type IvSorting = { id: string; desc: boolean } | null

export interface IvPageState {
  pageIndex: number
  pageSize: number
}

const isEmpty = (v: unknown) => v === null || v === undefined || v === ''
const text = (v: unknown) => (isEmpty(v) ? '' : String(v).toLowerCase())

// ---- Filter -----------------------------------------------------------------------------------

export interface IvFilter<T> {
  readonly globalFilter: WritableSignal<string>
  readonly columnFilters: WritableSignal<Record<string, unknown>>
  readonly rows: Signal<T[]>
  setFilter(value: string): void
  /** `''`, `null` or `undefined` removes the column's filter. */
  setColumnFilter(id: string, value: unknown): void
}

export interface IvFilterOptions<T> {
  columns: IvColumnDef<T>[]
  manual?: boolean
  initial?: { globalFilter?: string; columnFilters?: Record<string, unknown> }
}

export function ivFilter<T>(rows: Signal<T[]>, options: IvFilterOptions<T>): IvFilter<T> {
  const globalFilter = signal(options.initial?.globalFilter ?? '')
  const columnFilters = signal<Record<string, unknown>>(options.initial?.columnFilters ?? {})
  const byId = new Map(options.columns.map((c) => [c.id, c]))
  const searchable = options.columns.filter((c) => c.accessor)

  const filtered = computed(() => {
    const query = globalFilter().trim().toLowerCase()
    const filters = Object.entries(columnFilters())
      .map(([id, value]) => ({ column: byId.get(id), value }))
      .filter((f): f is { column: IvColumnDef<T>; value: unknown } => !!f.column)
    if (!query && !filters.length) return rows()
    return rows().filter(
      (row) =>
        (!query || searchable.some((c) => text(c.accessor!(row)).includes(query))) &&
        filters.every(({ column, value }) =>
          column.filterFn
            ? column.filterFn(row, value)
            : text(column.accessor?.(row)).includes(text(value)),
        ),
    )
  })

  return {
    globalFilter,
    columnFilters,
    rows: options.manual ? rows : filtered,
    setFilter: (value) => globalFilter.set(value),
    setColumnFilter: (id, value) =>
      columnFilters.update((all) => {
        const { [id]: _, ...rest } = all
        return isEmpty(value) ? rest : { ...rest, [id]: value }
      }),
  }
}

// ---- Sort -------------------------------------------------------------------------------------

export interface IvSort<T> {
  readonly sorting: WritableSignal<IvSorting>
  readonly rows: Signal<T[]>
  direction(id: string): 'asc' | 'desc' | null
  /** Ascending, then descending, then none. Another column starts at ascending. */
  toggleSort(id: string): void
}

export interface IvSortOptions<T> {
  columns: IvColumnDef<T>[]
  manual?: boolean
  initial?: IvSorting
}

export function ivSort<T>(rows: Signal<T[]>, options: IvSortOptions<T>): IvSort<T> {
  const sorting = signal<IvSorting>(options.initial ?? null)
  const byId = new Map(options.columns.map((c) => [c.id, c]))
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

  const compareValues = (a: unknown, b: unknown): number => {
    if (typeof a === 'number' && typeof b === 'number') return a - b
    if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
    return collator.compare(String(a), String(b))
  }

  const sorted = computed(() => {
    const s = sorting()
    const column = s && byId.get(s.id)
    if (!s || !column) return rows()
    const sign = s.desc ? -1 : 1
    const { sortFn, accessor } = column
    // Array.prototype.sort is stable; desc negates the compare instead of reversing, so ties keep data order.
    return [...rows()].sort((x, y) => {
      if (sortFn) return sign * sortFn(x, y)
      const a = accessor?.(x)
      const b = accessor?.(y)
      // Empty values go last in both directions.
      if (isEmpty(a) || isEmpty(b)) return isEmpty(a) === isEmpty(b) ? 0 : isEmpty(a) ? 1 : -1
      return sign * compareValues(a, b)
    })
  })

  return {
    sorting,
    rows: options.manual ? rows : sorted,
    direction: (id) => {
      const s = sorting()
      return s?.id === id ? (s.desc ? 'desc' : 'asc') : null
    },
    toggleSort: (id) =>
      sorting.update((s) => (s?.id !== id ? { id, desc: false } : s.desc ? null : { id, desc: true })),
  }
}

// ---- Pagination -------------------------------------------------------------------------------

export interface IvPagination<T> {
  readonly pagination: WritableSignal<IvPageState>
  /** The current page. In manual mode, the input rows. */
  readonly rows: Signal<T[]>
  readonly rowCount: Signal<number>
  /** At least 1. */
  readonly pageCount: Signal<number>
  /** The 0-based page index, clamped to the pages that exist. */
  readonly page: Signal<number>
  readonly canPrevious: Signal<boolean>
  readonly canNext: Signal<boolean>
  setPage(index: number): void
  /** Also goes back to the first page. */
  setPageSize(size: number): void
}

export interface IvPaginationOptions {
  pageSize?: number
  manual?: boolean
  /** The total row count in manual mode. */
  rowCount?: Signal<number>
  /** Reads signals; when they change, the page goes back to 0 (e.g. the filter state). */
  resetOn?: () => unknown
}

export function ivPagination<T>(rows: Signal<T[]>, options: IvPaginationOptions = {}): IvPagination<T> {
  const first: IvPageState = { pageIndex: 0, pageSize: options.pageSize ?? 10 }
  const resetOn = options.resetOn ?? (() => null)
  const pagination = linkedSignal<unknown, IvPageState>({
    source: resetOn,
    computation: (_, previous) => (previous ? { ...previous.value, pageIndex: 0 } : first),
  })
  const rowCount = computed(() => (options.manual && options.rowCount ? options.rowCount() : rows().length))
  const pageCount = computed(() => Math.max(1, Math.ceil(rowCount() / pagination().pageSize)))
  const page = computed(() => Math.min(Math.max(pagination().pageIndex, 0), pageCount() - 1))
  const paged = computed(() => {
    const { pageSize } = pagination()
    return rows().slice(page() * pageSize, (page() + 1) * pageSize)
  })

  return {
    pagination,
    rows: options.manual ? rows : paged,
    rowCount,
    pageCount,
    page,
    canPrevious: computed(() => page() > 0),
    canNext: computed(() => page() < pageCount() - 1),
    setPage: (index) =>
      pagination.update((p) => ({ ...p, pageIndex: Math.min(Math.max(index, 0), pageCount() - 1) })),
    setPageSize: (pageSize) => pagination.set({ pageIndex: 0, pageSize }),
  }
}

// ---- Row selection ----------------------------------------------------------------------------

export interface IvRowSelection<T> {
  readonly selected: WritableSignal<ReadonlySet<string>>
  /** Every given row is selected. False when there are no rows. */
  readonly allSelected: Signal<boolean>
  /** Some given rows are selected, not all. */
  readonly someSelected: Signal<boolean>
  /** There are rows to select (select all is disabled without). */
  readonly hasRows: Signal<boolean>
  isSelected(id: string): boolean
  toggle(id: string): void
  /** Selects every given row, or unselects them when all are selected. Other ids stay as they are. */
  toggleAll(): void
  clear(): void
}

export function ivRowSelection<T>(rows: Signal<T[]>, options: { getRowId: (row: T) => string }): IvRowSelection<T> {
  const selected = signal<ReadonlySet<string>>(new Set())
  const ids = computed(() => rows().map(options.getRowId))
  const count = computed(() => ids().filter((id) => selected().has(id)).length)
  const allSelected = computed(() => ids().length > 0 && count() === ids().length)

  return {
    selected,
    allSelected,
    someSelected: computed(() => count() > 0 && !allSelected()),
    hasRows: computed(() => ids().length > 0),
    isSelected: (id) => selected().has(id),
    toggle: (id) =>
      selected.update((s) => {
        const next = new Set(s)
        if (!next.delete(id)) next.add(id)
        return next
      }),
    toggleAll: () => {
      const all = allSelected()
      selected.update((s) => {
        const next = new Set(s)
        for (const id of ids()) all ? next.delete(id) : next.add(id)
        return next
      })
    },
    clear: () => selected.set(new Set()),
  }
}

// ---- Column visibility ------------------------------------------------------------------------

export interface IvColumnVisibility<T> {
  readonly visibility: WritableSignal<Record<string, boolean>>
  /** The visible columns, in order. */
  readonly columns: Signal<IvColumnDef<T>[]>
  readonly hideable: IvColumnDef<T>[]
  isVisible(id: string): boolean
  setVisible(id: string, visible: boolean): void
}

export function ivColumnVisibility<T>(
  columns: IvColumnDef<T>[],
  initial: Record<string, boolean> = {},
): IvColumnVisibility<T> {
  const visibility = signal(initial)
  return {
    visibility,
    columns: computed(() => columns.filter((c) => visibility()[c.id] !== false)),
    hideable: columns.filter((c) => c.hideable),
    isVisible: (id) => visibility()[id] !== false,
    setVisible: (id, visible) => visibility.update((v) => ({ ...v, [id]: visible })),
  }
}

// ---- Virtual rows -----------------------------------------------------------------------------

export interface IvVirtualRows<T> {
  /** Set by `[ivDataTableVirtual]` as the box scrolls. */
  readonly scrollTop: WritableSignal<number>
  /** Set by `[ivDataTableVirtual]` from the size of the box. */
  readonly viewportHeight: WritableSignal<number>
  /** The rows to render: those in view plus the overscan. */
  readonly rows: Signal<T[]>
  /** The index of the first rendered row. */
  readonly start: Signal<number>
  /** The height of the rows above the window, in px. */
  readonly before: Signal<number>
  /** The height of the rows below the window, in px. */
  readonly after: Signal<number>
  /** All data rows, rendered or not. */
  readonly rowCount: Signal<number>
  readonly rowHeight: number
  readonly headerRows: number
}

export interface IvVirtualRowsOptions {
  /** Every row has this height in px. */
  rowHeight: number
  /** Extra rows rendered on each side of the view. */
  overscan?: number
  /** The height used until the box is measured, and on the server. */
  viewportHeight?: number
  /** Rows in the table head, counted by `aria-rowcount` and `aria-rowindex`. */
  headerRows?: number
}

/** Renders only the rows in view. For fixed row heights. */
export function ivVirtualRows<T>(rows: Signal<T[]>, options: IvVirtualRowsOptions): IvVirtualRows<T> {
  const { rowHeight, overscan = 5, headerRows = 1 } = options
  const scrollTop = signal(0)
  const viewportHeight = signal(options.viewportHeight ?? 400)
  const rowCount = computed(() => rows().length)
  // One more than fits: the first and last row are often cut.
  const inView = computed(() => Math.ceil(viewportHeight() / rowHeight) + 1)
  // Clamped to the last full view: the data can shrink under the scroll position.
  const first = computed(() => Math.max(0, Math.min(Math.floor(scrollTop() / rowHeight), rowCount() - inView())))
  // Numbers, so a scroll inside one row changes nothing downstream.
  const start = computed(() => Math.max(0, first() - overscan))
  const end = computed(() => Math.min(rowCount(), first() + inView() + overscan))

  return {
    scrollTop,
    viewportHeight,
    rows: computed(() => rows().slice(start(), end())),
    start,
    before: computed(() => start() * rowHeight),
    after: computed(() => (rowCount() - end()) * rowHeight),
    rowCount,
    rowHeight,
    headerRows,
  }
}

// ---- Column sizing and pinning ----------------------------------------------------------------

export interface IvColumnSizing<T> {
  /** Widths the user set, by column id. */
  readonly widths: WritableSignal<Record<string, number>>
  /** Pins the user set, by column id. `null` unpins a column pinned in its definition. */
  readonly pinning: WritableSignal<Record<string, IvPinSide | null>>
  /** The given columns: left pinned, then the rest, then right pinned. Render in this order. */
  readonly columns: Signal<IvColumnDef<T>[]>
  /** The sum of the column widths, in px. */
  readonly totalWidth: Signal<number>
  readonly maxWidth: number
  header(id: string): string
  width(id: string): number
  minWidth(id: string): number
  /** Sets a width, clamped to the min and max. */
  resize(id: string, width: number): void
  /** Back to the width of the definition. */
  reset(id: string): void
  pinnedSide(id: string): IvPinSide | null
  pin(id: string, side: IvPinSide | null): void
  /** The sticky distance from the pinned edge, in px. 0 when not pinned. */
  offset(id: string): number
}

export interface IvColumnSizingOptions {
  /** For columns without a `width`. */
  defaultWidth?: number
  /** For columns without a `minWidth`. */
  minWidth?: number
  maxWidth?: number
}

/** Column widths and pinned columns. Give it `visibility.columns`, so hidden columns take no space. */
export function ivColumnSizing<T>(
  columns: Signal<IvColumnDef<T>[]>,
  options: IvColumnSizingOptions = {},
): IvColumnSizing<T> {
  const { defaultWidth = 150, minWidth = 60, maxWidth = 800 } = options
  const widths = signal<Record<string, number>>({})
  const pinning = signal<Record<string, IvPinSide | null>>({})
  const byId = computed(() => new Map(columns().map((c) => [c.id, c])))

  const min = (id: string) => byId().get(id)?.minWidth ?? minWidth
  const clamp = (id: string, width: number) => Math.max(min(id), Math.min(maxWidth, Math.round(width)))
  const width = (id: string) => clamp(id, widths()[id] ?? byId().get(id)?.width ?? defaultWidth)
  const side = (id: string) => {
    const set = pinning()[id]
    return set !== undefined ? set : (byId().get(id)?.pinned ?? null)
  }

  const ordered = computed(() => {
    const at = (wanted: IvPinSide | null) => columns().filter((c) => side(c.id) === wanted)
    return [...at('left'), ...at(null), ...at('right')]
  })
  const offsets = computed(() => {
    const result = new Map<string, number>()
    const stack = (list: IvColumnDef<T>[], edge: IvPinSide) => {
      let sum = 0
      for (const c of list) {
        if (side(c.id) !== edge) continue
        result.set(c.id, sum)
        sum += width(c.id)
      }
    }
    stack(ordered(), 'left')
    stack([...ordered()].reverse(), 'right')
    return result
  })

  return {
    widths,
    pinning,
    columns: ordered,
    totalWidth: computed(() => columns().reduce((sum, c) => sum + width(c.id), 0)),
    maxWidth,
    header: (id) => byId().get(id)?.header ?? id,
    width,
    minWidth: min,
    resize: (id, value) => widths.update((w) => ({ ...w, [id]: clamp(id, value) })),
    reset: (id) =>
      widths.update((all) => {
        const { [id]: _, ...rest } = all
        return rest
      }),
    pinnedSide: side,
    pin: (id, value) => pinning.update((p) => ({ ...p, [id]: value })),
    offset: (id) => offsets().get(id) ?? 0,
  }
}

// ---- The bundle -------------------------------------------------------------------------------

export interface IvDataTableQuery {
  sorting: IvSorting
  pagination: IvPageState
  globalFilter: string
  columnFilters: Record<string, unknown>
}

export interface IvDataTable<T> {
  readonly filter: IvFilter<T>
  readonly sort: IvSort<T>
  readonly pagination: IvPagination<T>
  /** Select all acts on the current page. */
  readonly selection: IvRowSelection<T>
  readonly visibility: IvColumnVisibility<T>
  /** The current page. */
  readonly rows: Signal<T[]>
  /** Everything a server needs to answer: feed it to `resource()` or `httpResource()`. */
  readonly query: Signal<IvDataTableQuery>
  readonly getRowId: (row: T) => string
}

export interface IvDataTableOptions<T> {
  data: Signal<T[]>
  columns: IvColumnDef<T>[]
  getRowId: (row: T) => string
  /** `server`: every feature is manual; the rows are the page the server sent. */
  mode?: 'client' | 'server'
  /** The total row count in server mode. */
  rowCount?: Signal<number>
  pageSize?: number
}

/** All five features, chained: filter, sort, pagination; selection over the page; column visibility. */
export function ivDataTable<T>(options: IvDataTableOptions<T>): IvDataTable<T> {
  const manual = options.mode === 'server'
  const { columns } = options
  const filter = ivFilter(options.data, { columns, manual })
  const sort = ivSort(filter.rows, { columns, manual })
  const pagination = ivPagination(sort.rows, {
    manual,
    pageSize: options.pageSize,
    rowCount: options.rowCount,
    resetOn: () => [filter.globalFilter(), filter.columnFilters()],
  })
  return {
    filter,
    sort,
    pagination,
    selection: ivRowSelection(pagination.rows, { getRowId: options.getRowId }),
    visibility: ivColumnVisibility(columns),
    rows: pagination.rows,
    query: computed(() => ({
      sorting: sort.sorting(),
      // The raw page, not the clamped one: the clamp reads rowCount, which a server answer to
      // this query sets, so reading it here would be a cycle.
      pagination: pagination.pagination(),
      globalFilter: filter.globalFilter(),
      columnFilters: filter.columnFilters(),
    })),
    getRowId: options.getRowId,
  }
}

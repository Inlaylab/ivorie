/** `is`/`is-not` fit every type, `contains` text, `gt`/`lt` numbers, `before`/`after` dates. */
export type IvFilterOperator = 'is' | 'is-not' | 'contains' | 'not-contains' | 'gt' | 'lt' | 'before' | 'after'

export interface IvFilterRule {
  field: string
  operator: IvFilterOperator
  /** Text, a number, a `YYYY-MM-DD` day, or the picked option values. `''`, `null` and `[]` filter nothing. */
  value: string | number | string[] | null
}

/** A cell as comparable text. A `Date` becomes its local day. */
function cellText(cell: unknown): string {
  if (cell instanceof Date) {
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${cell.getFullYear()}-${pad(cell.getMonth() + 1)}-${pad(cell.getDate())}`
  }
  return cell == null ? '' : String(cell).toLowerCase()
}

function matches(cell: unknown, { operator, value }: IvFilterRule): boolean {
  if (operator === 'is-not') return !matches(cell, { field: '', operator: 'is', value })
  if (operator === 'not-contains') return !matches(cell, { field: '', operator: 'contains', value })
  if (Array.isArray(value)) {
    return (Array.isArray(cell) ? cell : [cell]).some((c) => c != null && value.includes(String(c)))
  }
  const text = cellText(cell)
  if (!text) return false
  const wanted = String(value).toLowerCase()
  // A day rule also matches an ISO date-time string.
  const day = /^\d{4}-\d{2}-\d{2}$/.test(wanted) ? text.slice(0, 10) : text
  switch (operator) {
    case 'contains':
      return text.includes(wanted)
    case 'gt':
      return Number(cell) > Number(value)
    case 'lt':
      return Number(cell) < Number(value)
    case 'before':
      return day < wanted
    case 'after':
      return day > wanted
    default:
      return typeof value === 'number' ? Number(cell) === value : day === wanted
  }
}

/** The rows that match every rule. `accessor` reads a rule's field from a row. */
export function ivApplyFilters<T>(
  rows: readonly T[],
  rules: readonly IvFilterRule[],
  accessor: (row: T, field: string) => unknown,
): T[] {
  const active = rules.filter(({ value }) => value !== null && value !== '' && !(Array.isArray(value) && !value.length))
  return rows.filter((row) => active.every((rule) => matches(accessor(row, rule.field), rule)))
}

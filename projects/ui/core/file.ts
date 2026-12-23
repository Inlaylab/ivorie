/** True when `file` matches an `accept` list such as `image/*,.pdf`. Empty `accept` takes every file. */
export function acceptsFile(accept: string | undefined, file: File): boolean {
  const rules = (accept ?? '')
    .split(',')
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean)
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return (
    !rules.length ||
    rules.some((r) => (r.startsWith('.') ? name.endsWith(r) : r.endsWith('/*') ? type.startsWith(r.slice(0, -1)) : type === r))
  )
}

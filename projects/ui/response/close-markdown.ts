// Streamed Markdown arrives cut mid-way: an open fence turns the rest of the page into code, and an open
// `**` shows as raw stars until its closer lands. Closing them first keeps each render close to the final one.

const FENCE = /^ {0,3}(`{3,}|~{3,})/gm
/** A link or image whose address is still arriving: `[text](http…` at the very end. */
const OPEN_LINK = /(!?)\[([^\]\n]*)\]\([^)\s]*$/

const blank = (text: string) => ' '.repeat(text.length)

/**
 * Closes what a cut-off Markdown string left open: a code fence, inline code, `**`, `*` and `~~`. A mark with
 * nothing after it yet is dropped; a link still waiting for its address shows as its text. `_` is left
 * alone: in names like `snake_case` it is not emphasis. Finished Markdown comes back unchanged.
 */
export function closeMarkdown(markdown: string): string {
  const fences = markdown.match(FENCE) ?? []
  if (fences.length % 2) return `${markdown}${markdown.endsWith('\n') ? '' : '\n'}${fences[fences.length - 1].trim()}`
  // Inline marks never cross a blank line, so only the last paragraph can be open.
  const cut = markdown.lastIndexOf('\n\n')
  const start = cut < 0 ? 0 : cut + 2
  return markdown.slice(0, start) + closeInline(markdown.slice(start))
}

function closeInline(text: string): string {
  const ticks = [...text.matchAll(/`+/g)].filter((m) => m[0].length === 1).map((m) => m.index)
  const openCode = ticks.length % 2 ? ticks[ticks.length - 1] : -1
  // Hide code, where stars are just stars.
  let masked = text.replace(/`[^`\n]*`/g, blank)
  if (openCode >= 0) masked = masked.slice(0, openCode) + blank(masked.slice(openCode))

  const link = OPEN_LINK.exec(masked)
  if (link) return closeInline(link[1] ? text.slice(0, link.index).trimEnd() : text.slice(0, link.index) + link[2])

  const open: { at: number; mark: string }[] = openCode >= 0 ? [{ at: openCode, mark: '`' }] : []
  const last = (source: string, mark: string) => {
    const found = [...source.matchAll(new RegExp(mark.replace(/[*~]/g, '\\$&'), 'g'))].map((m) => m.index)
    if (found.length % 2) open.push({ at: found[found.length - 1], mark })
  }
  last(masked, '**')
  last(masked, '~~')
  // A single star: not part of `**`, not a list bullet, not a lone star between spaces.
  last(masked.replace(/\*\*/g, '  ').replace(/(^|\s)\*(?=\s|$)/gm, '$1 '), '*')

  let dropped = false
  for (const { at, mark } of open.sort((a, b) => b.at - a.at)) {
    if (text.slice(at + mark.length).trim() === '') {
      text = text.slice(0, at) + text.slice(at + mark.length)
      dropped = true
    } else {
      text += mark
    }
  }
  return dropped ? text.trimEnd() : text
}

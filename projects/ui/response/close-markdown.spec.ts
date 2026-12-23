import { describe, expect, it } from 'vitest'
import { closeMarkdown } from '@inlaylab/ivorie/response'

describe('closeMarkdown', () => {
  it('leaves finished Markdown alone', () => {
    const md = '# Title\n\nSome **bold**, *italic*, `code` and [a link](https://x.dev).\n\n* item\n* item\n'
    expect(closeMarkdown(md)).toBe(md)
  })

  it('closes an open code fence with the same marker', () => {
    expect(closeMarkdown('Run:\n\n```ts\nconst a = 1')).toBe('Run:\n\n```ts\nconst a = 1\n```')
    expect(closeMarkdown('~~~~\nx\n')).toBe('~~~~\nx\n~~~~')
  })

  it('does not touch emphasis inside an open fence', () => {
    expect(closeMarkdown('```\nconst a = b ** c')).toBe('```\nconst a = b ** c\n```')
  })

  it('closes bold, italic, strike and inline code, innermost first', () => {
    expect(closeMarkdown('Some **bold')).toBe('Some **bold**')
    expect(closeMarkdown('Some *it')).toBe('Some *it*')
    expect(closeMarkdown('Some ~~gone')).toBe('Some ~~gone~~')
    expect(closeMarkdown('Run `npm i')).toBe('Run `npm i`')
    expect(closeMarkdown('**bold and *both')).toBe('**bold and *both***')
  })

  it('ignores marks inside code spans and list bullets', () => {
    expect(closeMarkdown('Use `a*b` and **x')).toBe('Use `a*b` and **x**')
    expect(closeMarkdown('* one\n* two **b')).toBe('* one\n* two **b**')
  })

  it('drops a mark that has nothing after it yet', () => {
    expect(closeMarkdown('Hello **')).toBe('Hello')
    expect(closeMarkdown('Hello `')).toBe('Hello')
  })

  it('only checks the last paragraph', () => {
    expect(closeMarkdown('a * b\n\nSome **bold')).toBe('a * b\n\nSome **bold**')
  })

  it('shows a link whose address is still coming as its text', () => {
    expect(closeMarkdown('See [the docs](https://ex')).toBe('See the docs')
    expect(closeMarkdown('A picture ![chart](/img/c')).toBe('A picture')
  })
})

import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { IV_CODE_BLOCK_IMPORTS, IvCodeToken, provideIvHighlighter } from '@inlaylab/ivorie/code-block'

const CODE = 'const a = 1\n\nconst b = 2\n'

@Component({
  imports: [IV_CODE_BLOCK_IMPORTS],
  template: `
    <iv-code-block variant="destructive" size="sm">
      <iv-code-block-header>
        <iv-code-block-title>app.ts</iv-code-block-title>
        <iv-code-block-actions><button ivCodeBlockCopyButton [value]="code"></button></iv-code-block-actions>
      </iv-code-block-header>
      <pre ivCodeBlockContent [code]="code" language="ts" [lineNumbers]="numbered()" [startLine]="5"></pre>
      <iv-code-block-footer>Footer</iv-code-block-footer>
    </iv-code-block>
    <iv-code-block>
      <pre ivCodeBlockContent id="diff">
        <iv-code-block-line variant="removed">old</iv-code-block-line>
        <iv-code-block-line variant="added">new</iv-code-block-line>
      </pre>
    </iv-code-block>
  `,
})
class Host {
  code = CODE
  numbered = signal(false)
}

async function render(setup?: (h: Host) => void) {
  const fixture = TestBed.createComponent(Host)
  setup?.(fixture.componentInstance)
  await fixture.whenStable()
  return { fixture, el: fixture.nativeElement as HTMLElement }
}

const lines = (el: Element) => [...el.querySelectorAll('[data-slot="code-block-content"]')[0].querySelectorAll('[data-slot="code-block-line"]')]

afterEach(() => vi.useRealTimers())

describe('IvCodeBlock', () => {
  it('shows the code in a focusable, left-to-right pre', async () => {
    const { el } = await render()
    const block = el.querySelector('[data-slot="code-block"]') as HTMLElement
    expect([block.dataset['variant'], block.dataset['size']]).toEqual(['destructive', 'sm'])
    const pre = el.querySelector('pre[data-slot="code-block-content"]')!
    expect([pre.getAttribute('tabindex'), pre.getAttribute('dir')]).toEqual(['0', 'ltr'])
    expect(pre.querySelector('code')!.textContent).toBe(CODE)
    expect(el.querySelector('#diff [data-variant="added"]')!.textContent).toBe('new')
    await expect(el).toHaveNoViolations()
  })

  it('lines up an <ng-icon> in the title like a bare svg: the same gap and baseline', async () => {
    const { el } = await render()
    const title = el.querySelector('[data-slot="code-block-title"]')!
    // ng-icon's own unlayered style sets its vertical-align, so the host needs the important one.
    expect(title.className).toContain('[&>ng-icon]:me-1.5')
    expect(title.className).toContain('[&>ng-icon]:align-[-0.2em]!')
  })

  it('numbers the lines from startLine and keeps blank lines', async () => {
    const { el } = await render((h) => h.numbered.set(true))
    const pre = el.querySelector('pre') as HTMLElement
    expect(pre.hasAttribute('data-numbered')).toBe(true)
    expect(pre.style.counterReset).toBe('line 4')
    expect(lines(el).map((l) => l.textContent)).toEqual(['const a = 1', '\n', 'const b = 2'])
  })

  it('copies the value and says so', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    const { el, fixture } = await render()
    const button = el.querySelector('[data-slot="code-block-copy-button"]') as HTMLButtonElement
    expect([button.type, button.getAttribute('aria-label')]).toEqual(['button', 'Copy'])
    button.click()
    await fixture.whenStable()
    expect(writeText).toHaveBeenCalledWith(CODE)
    expect(button.getAttribute('aria-label')).toBe('Copied')
    expect(button.hasAttribute('data-copied')).toBe(true)
    expect(el.querySelector('[aria-live="polite"]')!.textContent).toBe('Copied')
  })

  it('colors the code with the provided highlighter', async () => {
    const highlight = vi.fn(async (code: string, language: string): Promise<IvCodeToken[][]> =>
      code
        .replace(/\n$/, '')
        .split('\n')
        .map((line) => (line ? [{ content: line, style: { color: language === 'ts' ? 'red' : 'blue' } }] : [])),
    )
    TestBed.configureTestingModule({ providers: [provideIvHighlighter(highlight)] })
    const { el, fixture } = await render()
    await fixture.whenStable()
    expect(highlight).toHaveBeenCalledWith(CODE, 'ts')
    const token = el.querySelector('pre [data-slot="code-block-line"] span[style]') as HTMLElement
    expect([token.textContent, token.style.color]).toEqual(['const a = 1', 'red'])
    expect(lines(el).map((l) => l.textContent)).toEqual(['const a = 1', '\n', 'const b = 2'])
  })
})

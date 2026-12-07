import { ChangeDetectionStrategy, Component, InjectionToken, Provider, booleanAttribute, computed, inject, input } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'
import { closeMarkdown } from './close-markdown'

/** Turns Markdown into HTML, such as `marked.parse` with `async: false`. */
export type IvMarkdown = (markdown: string) => string

export const IV_MARKDOWN = new InjectionToken<IvMarkdown | null>('IV_MARKDOWN', { factory: () => null })

/** Renders every response's Markdown with your parser. Without it, responses show plain text. */
export function provideIvMarkdown(render: IvMarkdown): Provider {
  return { provide: IV_MARKDOWN, useValue: render }
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

/** Text as HTML: escaped, a paragraph per blank line, a `<br>` per line break. */
export function plainTextHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .filter((p) => p.trim())
    .map((p) => `<p>${p.trim().replace(/[&<>"']/g, (c) => ESCAPES[c]).replace(/\n/g, '<br>')}</p>`)
    .join('')
}

/**
 * A model's reply. Renders `content` as Markdown through `provideIvMarkdown`, or as plain text without
 * it. While `streaming`, open fences and marks are closed first, so the text does not jump as it grows.
 * Angular sanitizes the HTML: scripts, event handlers and `javascript:` links are removed.
 */
@Component({
  selector: 'iv-response',
  host: {
    'data-slot': 'response',
    '[attr.data-streaming]': 'streaming() ? "" : null',
    '[attr.aria-busy]': 'streaming()',
    '[innerHTML]': 'html()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
})
export class IvResponse {
  /** The Markdown so far. */
  readonly content = input('')
  /** More text is coming. */
  readonly streaming = input(false, { transform: booleanAttribute })
  readonly class = input('')

  private readonly markdown = inject(IV_MARKDOWN)
  protected readonly html = computed(() => {
    const text = this.streaming() ? closeMarkdown(this.content()) : this.content()
    return this.markdown ? this.markdown(text) : plainTextHtml(text)
  })
  protected readonly classes = computed(() => cn('cn-response block min-w-0 wrap-break-word', this.class()))
}

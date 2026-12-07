import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  InjectionToken,
  Provider,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  resource,
  signal,
} from '@angular/core'
import { cva, VariantProps } from 'class-variance-authority'
import { ButtonVariants, buttonVariants } from '@inlaylab/ivorie/button'
import { cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'

/** One colored run of text in a highlighted line. */
export interface IvCodeToken {
  content: string
  /** Inline styles, such as `{ color: '#d73a49', '--dark': '#f97583' }`. */
  style?: Record<string, string>
  class?: string
}

/**
 * Turns code into tokens, one array per line. Return tokens, not HTML: Ivorie renders them as text,
 * so no markup from the highlighter reaches the page.
 */
export type IvHighlighter = (code: string, language: string) => IvCodeToken[][] | Promise<IvCodeToken[][]>

export const IV_HIGHLIGHTER = new InjectionToken<IvHighlighter | null>('IV_HIGHLIGHTER', { factory: () => null })

/** Colors every code block with your highlighter, such as Shiki's `codeToTokens`. Without it, code is plain. */
export function provideIvHighlighter(highlighter: IvHighlighter): Provider {
  return { provide: IV_HIGHLIGHTER, useValue: highlighter }
}

export const codeBlockVariants = cva('cn-code-block group/code-block relative flex w-full min-w-0 flex-col overflow-hidden', {
  variants: {
    variant: {
      default: 'cn-code-block-variant-default',
      destructive: 'cn-code-block-variant-destructive',
    },
  },
  defaultVariants: { variant: 'default' },
})

export type CodeBlockVariants = VariantProps<typeof codeBlockVariants>

export const codeBlockLineVariants = cva(
  "cn-code-block-line relative block min-h-lh after:absolute after:top-0 after:select-none in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid in-data-numbered:[counter-increment:line] in-data-numbered:before:content-[counter(line)] in-data-numbered:before:select-none in-data-numbered:supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_'']",
  {
    variants: {
      variant: {
        default: 'cn-code-block-line-variant-default',
        added: 'cn-code-block-line-variant-added',
        removed: 'cn-code-block-line-variant-removed',
        highlighted: 'cn-code-block-line-variant-highlighted',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export type CodeBlockLineVariants = VariantProps<typeof codeBlockLineVariants>

/** A box for code: a header with a title and actions, the code, a footer. */
@Component({
  selector: 'iv-code-block',
  host: {
    'data-slot': 'code-block',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvCodeBlock {
  readonly variant = input<NonNullable<CodeBlockVariants['variant']>>('default')
  readonly size = input<'default' | 'sm'>('default')
  readonly class = input('')

  protected readonly classes = computed(() => cn(codeBlockVariants({ variant: this.variant() }), this.class()))
}

@Component({
  selector: 'iv-code-block-header',
  host: { 'data-slot': 'code-block-header', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvCodeBlockHeader {
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn('cn-code-block-header flex min-w-0 shrink-0 items-center *:has-[>[data-slot=code-block-title]]:min-w-0', this.class()),
  )
}

@Component({
  selector: 'iv-code-block-title',
  host: { 'data-slot': 'code-block-title', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvCodeBlockTitle {
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn(
      // <ng-icon> keeps its own unlayered box and vertical-align, so its host gets the spacing and, with !, the alignment.
      'cn-code-block-title min-w-0 truncate [&_svg]:pointer-events-none [&_svg]:inline-block [&_svg]:align-[-0.2em] [&>ng-icon]:me-1.5 [&>ng-icon]:align-[-0.2em]!',
      this.class(),
    ),
  )
}

/** Buttons for the code. Placed straight in the block, they float in its corner and show on hover or focus. */
@Component({
  selector: 'iv-code-block-actions',
  host: { 'data-slot': 'code-block-actions', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvCodeBlockActions {
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn(
      'cn-code-block-actions ms-auto flex shrink-0 items-center [[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:z-10 [[data-slot=code-block]>&]:opacity-0 [[data-slot=code-block]>&]:transition-opacity [[data-slot=code-block]>&]:group-focus-within/code-block:opacity-100 [[data-slot=code-block]>&]:group-hover/code-block:opacity-100 [[data-slot=code-block]>&]:pointer-coarse:opacity-100',
      this.class(),
    ),
  )
}

/** Copies `value` and shows a check for two seconds. */
@Component({
  selector: 'button[ivCodeBlockCopyButton]',
  imports: [IvIcon],
  host: {
    type: 'button',
    'data-slot': 'code-block-copy-button',
    '[attr.data-copied]': 'copied() ? "" : null',
    '[attr.aria-label]': 'copied() ? "Copied" : "Copy"',
    '[class]': 'classes()',
    '(click)': 'copy()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (copied()) {
      <svg ivIcon="check"></svg>
    } @else {
      <svg ivIcon="copy"></svg>
    }
    <span aria-live="polite" class="sr-only">{{ copied() ? 'Copied' : '' }}</span>`,
})
export class IvCodeBlockCopyButton {
  readonly value = input.required<string>()
  readonly variant = input<ButtonVariants['variant']>('ghost')
  readonly size = input<ButtonVariants['size']>('icon-xs')
  readonly class = input('')

  protected readonly copied = signal(false)
  private readonly clipboard = inject(DOCUMENT).defaultView?.navigator.clipboard
  private timer: ReturnType<typeof setTimeout> | undefined
  protected readonly classes = computed(() =>
    cn(buttonVariants({ variant: this.variant(), size: this.size() }), 'cn-code-block-copy-button', this.class()),
  )

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer))
  }

  protected copy(): void {
    this.clipboard
      ?.writeText(this.value())
      .then(() => {
        this.copied.set(true)
        clearTimeout(this.timer)
        this.timer = setTimeout(() => this.copied.set(false), 2000)
      })
      // Denied or not focused: the icon stays, so the reader can try again.
      .catch(() => {})
  }
}

/** One line. Project lines yourself to mark a diff: `added`, `removed` or `highlighted`. */
@Component({
  selector: 'iv-code-block-line',
  host: { 'data-slot': 'code-block-line', '[attr.data-variant]': 'variant()', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-slot="code-block-line-content" class="min-w-0"><ng-content /></span>`,
})
export class IvCodeBlockLine {
  readonly variant = input<NonNullable<CodeBlockLineVariants['variant']>>('default')
  readonly class = input('')

  protected readonly classes = computed(() => cn(codeBlockLineVariants({ variant: this.variant() }), this.class()))
}

const plainLines = (code: string): IvCodeToken[][] =>
  code
    .replace(/\n$/, '')
    .split('\n')
    .map((line) => (line ? [{ content: line }] : []))

/**
 * The code. Pass it as `code`, or project `iv-code-block-line` rows. With a highlighter provided, `code`
 * is colored; until the tokens arrive it shows plain.
 */
@Component({
  selector: 'pre[ivCodeBlockContent]',
  imports: [IvCodeBlockLine],
  host: {
    'data-slot': 'code-block-content',
    dir: 'ltr',
    tabindex: '0',
    '[attr.data-wrap]': 'wrap() ? "" : null',
    '[attr.data-numbered]': 'lineNumbers() ? "" : null',
    '[style.counter-reset]': '"line " + (startLine() - 1)',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  // On one line: whitespace inside a pre is shown.
  template: `<code data-slot="code-block-code" class="cn-code-block-code grid min-h-lh min-w-max content-start in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0">@if (lines(); as lines) {@for (line of lines; track $index) {<iv-code-block-line>@for (token of line; track $index) {<span [style]="token.style" [class]="token.class">{{ token.content }}</span>} @empty {{{ '\\n' }}}</iv-code-block-line>}} @else if (code() !== undefined) {{{ code() }}} @else {<ng-content />}</code>`,
})
export class IvCodeBlockContent {
  readonly code = input<string>()
  /** Passed to the highlighter. */
  readonly language = input('text')
  /** Wraps long lines instead of scrolling sideways. */
  readonly wrap = input(false, { transform: booleanAttribute })
  readonly lineNumbers = input(false, { transform: booleanAttribute })
  /** The number of the first line. */
  readonly startLine = input(1, { transform: numberAttribute })
  readonly class = input('')

  private readonly highlighter = inject(IV_HIGHLIGHTER)
  private readonly tokens = resource({
    params: () => {
      const code = this.code()
      return this.highlighter && code !== undefined ? { code, language: this.language() } : undefined
    },
    loader: async ({ params }) => this.highlighter!(params.code, params.language),
  })
  protected readonly lines = computed(() => {
    const code = this.code()
    if (this.tokens.hasValue()) return this.tokens.value()
    return code !== undefined && (this.lineNumbers() || this.highlighter) ? plainLines(code) : null
  })
  // shadcn's `scrollbar-thin` comes from a plugin; the plain property does the same.
  protected readonly classes = computed(() =>
    cn(
      'cn-code-block-content min-h-0 min-w-0 scroll-fade-x [scrollbar-width:thin] overflow-auto text-start font-mono outline-none data-wrap:scroll-fade-y data-wrap:wrap-break-word data-wrap:whitespace-pre-wrap',
      this.class(),
    ),
  )
}

@Component({
  selector: 'iv-code-block-footer',
  host: { 'data-slot': 'code-block-footer', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvCodeBlockFooter {
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-code-block-footer flex min-w-0 shrink-0 items-center', this.class()))
}

export const IV_CODE_BLOCK_IMPORTS = [
  IvCodeBlock,
  IvCodeBlockHeader,
  IvCodeBlockTitle,
  IvCodeBlockActions,
  IvCodeBlockCopyButton,
  IvCodeBlockContent,
  IvCodeBlockLine,
  IvCodeBlockFooter,
] as const

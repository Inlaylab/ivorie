import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  untracked,
} from '@angular/core'
import { ButtonVariants, buttonVariants } from '@inlaylab/ivorie/button'
import { cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'
import {
  MessageScrollerDefaultScrollPosition,
  MessageScrollerScrollOptions,
  Scroller,
  USER_SCROLL_KEYS,
} from './scroller'

export type {
  MessageScrollerDefaultScrollPosition,
  MessageScrollerScrollAlign,
  MessageScrollerScrollOptions,
  MessageScrollerScrollable,
} from './scroller'

/**
 * A chat transcript that follows new messages, holds a new turn at the top while its reply streams,
 * keeps its place when older messages load above, and opens where you ask.
 */
@Component({
  selector: 'iv-message-scroller',
  exportAs: 'ivMessageScroller',
  host: {
    'data-slot': 'message-scroller',
    '[attr.data-scrollable]': 'scrollableAttr()',
    '[attr.data-autoscrolling]': 'scroller.autoscrolling() ? "" : null',
    '[attr.data-pending-scroll]': 'pendingScroll() ? "" : null',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvMessageScroller {
  /** Follow new content while the viewport is at the end. */
  readonly autoScroll = input(false, { transform: booleanAttribute })
  /** Where the transcript opens on its first non-empty render. */
  readonly defaultScrollPosition = input<MessageScrollerDefaultScrollPosition>('end')
  /** Distance from an edge, in px, that still counts as at the edge. */
  readonly scrollEdgeThreshold = input(8, { transform: numberAttribute })
  /** Pixels of the previous row kept in view above a new turn. */
  readonly scrollPreviousItemPeek = input(64, { transform: numberAttribute })
  /** Margin on the aligned edge for scrollToMessage, in px. */
  readonly scrollMargin = input(0, { transform: numberAttribute })
  readonly class = input('')

  /** @internal The scroll logic the parts share. */
  readonly scroller = new Scroller(this, inject(DOCUMENT).defaultView as Window)

  /** True until the opening position applies; the viewport stays invisible meanwhile. */
  readonly pendingScroll = computed(() => this.scroller.pending() && this.defaultScrollPosition() !== 'start')
  protected readonly scrollableAttr = computed(() => {
    const { start, end } = this.scroller.scrollable()
    return [start && 'start', end && 'end'].filter(Boolean).join(' ') || null
  })
  protected readonly classes = computed(() =>
    cn('cn-message-scroller group/message-scroller relative flex size-full min-h-0 flex-col overflow-hidden', this.class()),
  )

  constructor() {
    // Track autoScroll only: the controller reads its own state signals, and those must not re-run this.
    effect(() => {
      this.autoScroll()
      untracked(() => this.scroller.autoScrollChanged())
    })
    inject(DestroyRef).onDestroy(() => this.scroller.destroy())
  }

  /** Scrolls to the newest message. False before the viewport renders. */
  scrollToEnd(options?: MessageScrollerScrollOptions): boolean {
    return this.scroller.scrollToEnd(options)
  }

  /** Scrolls to the oldest message. False before the viewport renders. */
  scrollToStart(options?: MessageScrollerScrollOptions): boolean {
    return this.scroller.scrollToStart(options)
  }

  /** Scrolls to the row with this `messageId`. False for an unknown id. */
  scrollToMessage(messageId: string, options?: MessageScrollerScrollOptions): boolean {
    return this.scroller.scrollToMessage(messageId, options)
  }
}

/** The scrolling area. A labelled region, so keyboard users can focus it and scroll. */
@Component({
  selector: 'iv-message-scroller-viewport',
  host: {
    'data-slot': 'message-scroller-viewport',
    role: 'region',
    'aria-label': 'Messages',
    tabindex: '0',
    '[attr.data-autoscrolling]': 'scroller.autoscrolling() ? "" : null',
    '[attr.data-pending-scroll]': 'root.pendingScroll() ? "" : null',
    '[class]': 'classes()',
    '(scroll)': 'scroller.scrolled()',
    '(wheel)': 'scroller.userScrollIntent()',
    '(touchmove)': 'scroller.userScrollIntent()',
    '(keydown)': 'onKeydown($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvMessageScrollerViewport {
  /** Keep the first visible row still when rows load above it. */
  readonly preserveScrollOnPrepend = input(true, { transform: booleanAttribute })
  readonly class = input('')

  protected readonly root = inject(IvMessageScroller)
  protected readonly scroller = this.root.scroller

  // shadcn's scrollbar-* utilities come from a plugin; plain properties do the same here.
  protected readonly classes = computed(() =>
    cn(
      'cn-message-scroller-viewport size-full min-h-0 min-w-0 scroll-fade-b [scrollbar-width:thin] [scrollbar-gutter:stable] overflow-y-auto overscroll-contain contain-content data-autoscrolling:[scrollbar-color:transparent_transparent] data-pending-scroll:invisible',
      this.class(),
    ),
  )

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
    // Browser only: the server has no layout to measure.
    afterNextRender(() => (this.scroller.viewport = host))
    effect(() => (this.scroller.preserveScrollOnPrepend = this.preserveScrollOnPrepend()))
    observeResize(host, () => this.scroller.resized())
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (USER_SCROLL_KEYS.has(event.key)) this.scroller.userScrollIntent()
  }
}

/** The rows. A log, so screen readers announce new messages. */
@Component({
  selector: 'iv-message-scroller-content',
  host: {
    'data-slot': 'message-scroller-content',
    role: 'log',
    'aria-relevant': 'additions',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The tail spacer makes room below a new turn so it can sit at the top before its reply fills in.
  template: `<ng-content /><div #spacer aria-hidden="true" data-message-scroller-spacer hidden [class]="spacerClass()"></div>`,
})
export class IvMessageScrollerContent {
  /** Class for the tail spacer. */
  readonly spacerClass = input('')
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-message-scroller-content flex h-max min-h-full flex-col', this.class()))

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
    const scroller = inject(IvMessageScroller).scroller
    const destroyRef = inject(DestroyRef)
    afterNextRender(() => {
      scroller.content = host
      scroller.setSpacer(host.querySelector<HTMLElement>(':scope > [data-message-scroller-spacer]')!)
      scroller.contentChanged()
      const view = host.ownerDocument.defaultView
      if (!view?.MutationObserver) return
      const observer = new view.MutationObserver(() => scroller.contentChanged())
      observer.observe(host, { childList: true })
      destroyRef.onDestroy(() => observer.disconnect())
    })
    observeResize(host, () => scroller.resized())
  }
}

/** One row: a message, a marker, a typing row, a "load more" row. */
@Component({
  selector: 'iv-message-scroller-item',
  host: {
    'data-slot': 'message-scroller-item',
    '[attr.data-message-id]': 'messageId() ?? null',
    '[attr.data-scroll-anchor]': 'scrollAnchor()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvMessageScrollerItem {
  /** A stable id for scrollToMessage and for keeping place on prepend. */
  readonly messageId = input<string>()
  /** Marks the start of a turn: a new one moves to the top, and `last-anchor` opens on the last one. */
  readonly scrollAnchor = input(false, { transform: booleanAttribute })
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn('cn-message-scroller-item min-w-0 shrink-0 [contain-intrinsic-size:auto_10rem] [content-visibility:auto]', this.class()),
  )

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
    const scroller = inject(IvMessageScroller).scroller
    effect((onCleanup) => {
      const id = this.messageId()
      if (id === undefined) return
      scroller.register(id, host)
      onCleanup(() => scroller.unregister(id, host))
    })
  }
}

/**
 * Scrolls to the end, or the start with `direction="start"`. Inert and hidden while there is nothing that way.
 * Give it content to replace the arrow and its label.
 */
@Component({
  selector: 'button[ivMessageScrollerButton]',
  imports: [IvIcon],
  host: {
    type: 'button',
    'data-slot': 'message-scroller-button',
    '[attr.data-active]': 'active()',
    '[attr.data-direction]': 'direction()',
    '[attr.inert]': 'active() ? null : ""',
    '[attr.tabindex]': 'active() ? null : -1',
    '[class]': 'classes()',
    '(click)': 'scroll($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content><svg ivIcon="arrow-down"></svg><span class="sr-only">Scroll to {{ direction() }}</span></ng-content>`,
})
export class IvMessageScrollerButton {
  readonly direction = input<'start' | 'end'>('end')
  readonly behavior = input<ScrollBehavior>('smooth')
  readonly variant = input<ButtonVariants['variant']>('secondary')
  readonly size = input<ButtonVariants['size']>('icon-sm')
  readonly class = input('')

  private readonly root = inject(IvMessageScroller)
  protected readonly active = computed(() => this.root.scroller.scrollable()[this.direction()])
  protected readonly classes = computed(() =>
    cn(
      buttonVariants({ variant: this.variant(), size: this.size() }),
      'cn-message-scroller-button absolute inset-s-1/2 -translate-x-1/2 border-border bg-background text-foreground transition-[translate,scale,opacity] duration-200 hover:bg-muted hover:text-foreground data-[active=false]:pointer-events-none data-[active=false]:scale-95 data-[active=false]:opacity-0 data-[active=false]:duration-400 data-[active=false]:ease-[cubic-bezier(0.7,0,0.84,0)] data-[active=true]:translate-y-0 data-[active=true]:scale-100 data-[active=true]:opacity-100 data-[active=true]:ease-[cubic-bezier(0.23,1,0.32,1)] data-[direction=end]:bottom-4 data-[direction=end]:data-[active=false]:translate-y-full data-[direction=start]:top-4 data-[direction=start]:data-[active=false]:-translate-y-full rtl:translate-x-1/2 data-[direction=start]:[&_svg]:rotate-180',
      this.class(),
    ),
  )

  protected scroll(event: MouseEvent): void {
    // The button turns inert at the edge; drop focus first so it is not lost with it.
    ;(event.currentTarget as HTMLElement).blur()
    const options = { behavior: this.behavior() }
    if (this.direction() === 'start') this.root.scrollToStart(options)
    else this.root.scrollToEnd(options)
  }
}

/** Calls `fn` once per frame while the element changes size. Browser only. */
function observeResize(el: HTMLElement, fn: () => void): void {
  const destroyRef = inject(DestroyRef)
  afterNextRender(() => {
    const view = el.ownerDocument.defaultView
    if (!view?.ResizeObserver) return
    let frame: number | null = null
    const observer = new view.ResizeObserver(() => {
      frame ??= view.requestAnimationFrame(() => {
        frame = null
        fn()
      })
    })
    observer.observe(el)
    destroyRef.onDestroy(() => {
      observer.disconnect()
      if (frame !== null) view.cancelAnimationFrame(frame)
    })
  })
}

export const IV_MESSAGE_SCROLLER_IMPORTS = [
  IvMessageScroller,
  IvMessageScrollerViewport,
  IvMessageScrollerContent,
  IvMessageScrollerItem,
  IvMessageScrollerButton,
] as const

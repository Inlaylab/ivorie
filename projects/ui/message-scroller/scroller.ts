// The scroll logic of a chat transcript, ported from shadcn's headless MessageScroller (MIT,
// packages/react/src/message-scroller). It decides when to scroll; the components only wire DOM events to it.
import { signal } from '@angular/core'

/** Viewport alignment for scrollToMessage. */
export type MessageScrollerScrollAlign = 'start' | 'center' | 'end' | 'nearest'

/** Where a saved transcript opens on its first non-empty render. */
export type MessageScrollerDefaultScrollPosition = 'start' | 'end' | 'last-anchor'

export interface MessageScrollerScrollOptions {
  align?: MessageScrollerScrollAlign
  behavior?: ScrollBehavior
  /** Margin on the aligned edge, in pixels. Defaults to the scroller's `scrollMargin`. */
  scrollMargin?: number
}

/** Which edges the viewport can still scroll toward. */
export interface MessageScrollerScrollable {
  start: boolean
  end: boolean
}

export interface ScrollerOptions {
  autoScroll(): boolean
  defaultScrollPosition(): MessageScrollerDefaultScrollPosition
  scrollEdgeThreshold(): number
  scrollPreviousItemPeek(): number
  scrollMargin(): number
}

/**
 * following-bottom: autoScroll on, pinned to the latest message.
 * free-scrolling: the reader scrolled away; the position is left alone (prepends are still preserved).
 * anchored-to-message: holding a turn at the reading line while its reply streams.
 * settling-jump: a programmatic jump is animating; intent detection waits until it settles.
 */
type Mode = 'following-bottom' | 'free-scrolling' | 'anchored-to-message' | 'settling-jump'

/** Two scrollTop values this close are equal: absorbs zoom and HiDPI rounding. */
const EPSILON = 0.5
/** How long data-autoscrolling stays on during a programmatic smooth scroll. */
const AUTOSCROLLING_CLEAR_DELAY = 180
/** Keys that count as the reader scrolling on purpose, which releases follow-bottom. */
export const USER_SCROLL_KEYS = new Set(['ArrowDown', 'ArrowUp', 'End', 'Home', 'PageDown', 'PageUp', ' '])

const px = (value: string | undefined) => {
  const n = Number.parseFloat(value ?? '')
  return Number.isFinite(n) ? n : 0
}

export class Scroller {
  /** Published scroll state: drives the buttons and `data-scrollable`. */
  readonly scrollable = signal<MessageScrollerScrollable>({ start: false, end: false })
  readonly autoscrolling = signal(false)
  /** True until the opening position applies: the viewport stays invisible so it does not flash at the top. */
  readonly pending = signal(true)

  viewport: HTMLElement | null = null
  content: HTMLElement | null = null
  spacer: HTMLElement | null = null
  preserveScrollOnPrepend = true

  // The opening position sets the real mode; inputs are not bound yet when this is built.
  private mode: Mode = 'free-scrolling'
  private lastScrollTop = 0
  private itemCount = 0
  private firstItem: HTMLElement | null = null
  private defaultApplied = false
  private spacerHeight = 0
  private spacerGap = 0
  private anchoredTurn: HTMLElement | null = null
  private prependRestore: { element: HTMLElement; viewportTop: number } | null = null
  private pendingScrollTo: { messageId: string; options?: MessageScrollerScrollOptions } | null = null
  private readonly handledAnchors = new WeakSet<HTMLElement>()
  private readonly messages = new Map<string, HTMLElement>()
  private stateFrame: number | null = null
  private pendingFrame: number | null = null
  private autoscrollingTimer: ReturnType<typeof setTimeout> | null = null

  constructor(
    private readonly o: ScrollerOptions,
    private readonly win: Window,
  ) {}

  destroy(): void {
    if (this.stateFrame !== null) this.win.cancelAnimationFrame(this.stateFrame)
    if (this.pendingFrame !== null) this.win.cancelAnimationFrame(this.pendingFrame)
    if (this.autoscrollingTimer !== null) clearTimeout(this.autoscrollingTimer)
  }

  // ── Geometry ──────────────────────────────────────────────────────────────

  private items(): HTMLElement[] {
    return this.content ? [...this.content.children].filter((c): c is HTMLElement => c instanceof HTMLElement && c !== this.spacer) : []
  }

  private blockPadding(el: Element | null | undefined) {
    if (!el) return { start: 0, end: 0 }
    const s = this.win.getComputedStyle(el)
    return { start: px(s.paddingBlockStart || s.paddingTop), end: px(s.paddingBlockEnd || s.paddingBottom) }
  }

  private elementTop(el: HTMLElement, viewport: HTMLElement): number {
    return el.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop
  }

  private viewportTop(el: HTMLElement, viewport: HTMLElement): number {
    return el.getBoundingClientRect().top - viewport.getBoundingClientRect().top
  }

  /** The bottom of the last row in scroll coordinates, without the tail spacer. */
  private contentBottom(viewport: HTMLElement): number {
    const padding = this.blockPadding(this.content)
    const top = viewport.getBoundingClientRect().top
    let bottom = padding.start + padding.end
    for (const item of this.items()) bottom = Math.max(bottom, item.getBoundingClientRect().bottom - top + viewport.scrollTop + padding.end)
    return bottom
  }

  private measure(): MessageScrollerScrollable {
    const viewport = this.viewport
    if (!viewport || !this.content) return { start: false, end: false }
    const threshold = this.o.scrollEdgeThreshold()
    return {
      start: viewport.scrollTop > threshold,
      end: this.contentBottom(viewport) - viewport.scrollTop - viewport.clientHeight > threshold,
    }
  }

  private targetScrollTop(el: HTMLElement, align: MessageScrollerScrollAlign, margin: number, viewport: HTMLElement): number {
    const top = this.elementTop(el, viewport)
    const height = el.getBoundingClientRect().height
    const pad = this.blockPadding(this.content)
    if (align === 'center') return top - pad.start - (Math.max(0, viewport.clientHeight - pad.start - pad.end) - height) / 2 - margin
    if (align === 'end') return top - viewport.clientHeight + height + pad.end + margin
    if (align === 'nearest') {
      const bottom = top + height
      if (top >= viewport.scrollTop + pad.start && bottom <= viewport.scrollTop + viewport.clientHeight - pad.end) return viewport.scrollTop
      if (top < viewport.scrollTop + pad.start) return top - pad.start - margin
      return bottom - viewport.clientHeight + pad.end + margin
    }
    return top - pad.start - margin
  }

  // ── State ─────────────────────────────────────────────────────────────────

  /**
   * The one follow-bottom transition: arm at the bottom, release on any scroll away (a scrollbar drag too).
   * Not during a programmatic scroll, so the auto-scroll cannot release itself, and not while a turn is
   * anchored: its tail spacer reads as "at the end", and re-arming there would yank the reader off it.
   */
  private reconcileFollow(state: MessageScrollerScrollable): void {
    const scrollTop = this.viewport?.scrollTop ?? 0
    // Growth past the live edge also reads as "not at the end"; only a scroll up moves scrollTop up.
    const scrolledUp = scrollTop < this.lastScrollTop - EPSILON
    this.lastScrollTop = scrollTop
    if (this.o.autoScroll() && !state.end && this.mode !== 'settling-jump' && this.mode !== 'anchored-to-message') {
      this.mode = 'following-bottom'
    } else if (this.mode === 'following-bottom' && state.end && scrolledUp && !this.autoscrolling()) {
      this.mode = 'free-scrolling'
    }
  }

  commit(): void {
    const state = this.measure()
    this.reconcileFollow(state)
    // While following, the scroller is already closing the gap a streamed chunk opened: publishing it
    // would strobe the scroll button once per chunk.
    const published = this.mode === 'following-bottom' ? { ...state, end: false } : state
    const current = this.scrollable()
    if (current.start !== published.start || current.end !== published.end) this.scrollable.set(published)
  }

  private scheduleCommit(): void {
    if (this.stateFrame !== null) return
    this.stateFrame = this.win.requestAnimationFrame(() => {
      this.stateFrame = null
      this.commit()
    })
  }

  private setAutoscrolling(on: boolean): void {
    if (this.autoscrollingTimer !== null) clearTimeout(this.autoscrollingTimer)
    this.autoscrollingTimer = null
    if (this.autoscrolling() !== on) {
      this.autoscrolling.set(on)
      this.commit()
    }
    if (on) {
      this.autoscrollingTimer = setTimeout(() => {
        this.autoscrollingTimer = null
        this.autoscrolling.set(false)
        this.commit()
      }, AUTOSCROLLING_CLEAR_DELAY)
    }
  }

  private setSpacerHeight(height: number): void {
    const spacer = this.spacer
    const next = Math.max(0, Math.ceil(height))
    if (!spacer || this.spacerHeight === next) return
    this.spacerHeight = next
    spacer.hidden = next === 0
    spacer.style.height = `${next}px`
    // The spacer is one more flex row: cancel the row gap above it.
    spacer.style.marginTop = next > 0 ? `${-this.spacerGap}px` : ''
  }

  setSpacer(el: HTMLElement): void {
    this.spacer = el
    const s = el.parentElement ? this.win.getComputedStyle(el.parentElement) : null
    this.spacerGap = s ? px(s.rowGap === 'normal' ? s.gap : s.rowGap) : 0
  }

  private markDefaultApplied(): void {
    this.defaultApplied = true
    this.pending.set(false)
  }

  // ── Commands ──────────────────────────────────────────────────────────────

  private scrollToPosition(top: number, behavior: ScrollBehavior = 'auto', autoscrolling = false): void {
    const viewport = this.viewport
    if (!viewport) return
    const next = Math.max(0, top)
    if (Math.abs(viewport.scrollTop - next) <= EPSILON) {
      viewport.scrollTop = next
      this.commit()
      return
    }
    if (autoscrolling) this.setAutoscrolling(true)
    viewport.scrollTo({ top: next, behavior })
    this.scheduleCommit()
  }

  scrollToStart({ behavior = 'auto' }: MessageScrollerScrollOptions = {}): boolean {
    if (!this.viewport) return false
    this.setSpacerHeight(0)
    this.anchoredTurn = null
    this.mode = 'free-scrolling'
    this.scrollToPosition(0, behavior)
    return true
  }

  scrollToEnd({ behavior = 'auto' }: MessageScrollerScrollOptions = {}): boolean {
    const viewport = this.viewport
    if (!viewport) return false
    this.setSpacerHeight(0)
    this.anchoredTurn = null
    this.mode = this.o.autoScroll() ? 'following-bottom' : 'free-scrolling'
    this.scrollToPosition(Math.max(0, viewport.scrollHeight - viewport.clientHeight), behavior, true)
    return true
  }

  /**
   * Scrolls a row into place. `keepPreviousPeek` anchors a new turn: it lands below the peek of the turn
   * before it and stays there while its reply streams, with a tail spacer making room below.
   */
  private scrollToElement(
    el: HTMLElement,
    { align = 'start', behavior = 'auto', scrollMargin = this.o.scrollMargin() }: MessageScrollerScrollOptions = {},
    keepPreviousPeek = false,
  ): boolean {
    const viewport = this.viewport
    if (!this.content || !viewport || !this.content.contains(el)) return false
    const top = this.targetScrollTop(el, align, keepPreviousPeek ? scrollMargin + this.o.scrollPreviousItemPeek() : scrollMargin, viewport)
    this.setSpacerHeight(top + viewport.clientHeight - this.contentBottom(viewport))
    // Seed the prepend anchor with the target, so a prepend before this scroll settles keeps it in place.
    this.prependRestore = { element: el, viewportTop: this.viewportTop(el, viewport) }
    this.mode = keepPreviousPeek ? 'anchored-to-message' : 'settling-jump'
    this.anchoredTurn = keepPreviousPeek ? el : null
    this.scrollToPosition(top, behavior)
    return true
  }

  /**
   * Scrolls to a row by its `messageId`. Returns false for an unknown id. A row that is not rendered yet
   * (an empty transcript still loading) is scrolled to when it arrives.
   */
  scrollToMessage(messageId: string, options?: MessageScrollerScrollOptions): boolean {
    const el = this.messages.get(messageId)
    if (!el) {
      if (this.itemCount !== 0) return false
      this.pendingScrollTo = { messageId, options }
      this.markDefaultApplied()
      return true
    }
    this.markDefaultApplied()
    if (this.scrollToElement(el, options)) this.pendingScrollTo = null
    else this.pendingScrollTo = { messageId, options }
    return true
  }

  private flushPendingScrollTo(): boolean {
    const pending = this.pendingScrollTo
    const el = pending && this.messages.get(pending.messageId)
    if (!pending || !el || !this.scrollToElement(el, pending.options)) return false
    this.pendingScrollTo = null
    this.markDefaultApplied()
    return true
  }

  private reanchor(): boolean {
    const el = this.anchoredTurn
    if (!el || !el.isConnected || this.mode !== 'anchored-to-message') return false
    return this.scrollToElement(el, { align: 'start' }, true)
  }

  // ── Reactions ─────────────────────────────────────────────────────────────

  private capturePrependAnchor(): void {
    const viewport = this.viewport
    this.prependRestore = null
    if (!viewport) return
    const box = viewport.getBoundingClientRect()
    for (const item of this.items()) {
      if (!item.dataset['messageId']) continue
      const rect = item.getBoundingClientRect()
      if (rect.bottom > box.top && rect.top < box.bottom) {
        this.prependRestore = { element: item, viewportTop: this.viewportTop(item, viewport) }
        return
      }
    }
  }

  /** Keeps the first visible row still after rows are added above it. A no-op where the browser did it. */
  private restorePrepended(): void {
    const anchor = this.prependRestore
    const viewport = this.viewport
    if (!anchor || !viewport || !anchor.element.isConnected) return
    const delta = this.viewportTop(anchor.element, viewport) - anchor.viewportTop
    if (Math.abs(delta) <= EPSILON) return
    viewport.scrollTop += delta
    anchor.viewportTop = this.viewportTop(anchor.element, viewport)
    this.scheduleCommit()
  }

  private applyDefaultPosition(): boolean {
    if (this.defaultApplied || this.itemCount === 0) return false
    const position = this.o.defaultScrollPosition()
    let handled: boolean
    if (position === 'last-anchor') {
      const viewport = this.viewport
      const anchor = [...this.items()].reverse().find((i) => i.dataset['scrollAnchor'] === 'true')
      // A short last turn already fits below its anchor: opening at the end shows it whole, with no gap.
      handled =
        !viewport || !anchor || this.contentBottom(viewport) - this.elementTop(anchor, viewport) <= viewport.clientHeight
          ? this.scrollToEnd()
          : this.scrollToElement(anchor, { align: 'start' }, true)
    } else {
      handled = position === 'end' ? this.scrollToEnd() : this.scrollToStart()
    }
    if (handled) this.markDefaultApplied()
    return handled
  }

  /** Rows were added, removed or moved. Order matters: first content, prepended, appended, updated. */
  contentChanged(): void {
    if (!this.content) return
    const items = this.items()
    const previousCount = this.itemCount
    const previousFirst = this.firstItem
    this.itemCount = items.length
    this.firstItem = items[0] ?? null
    this.reconcile(items, previousCount, previousFirst)
    this.capturePrependAnchor()
  }

  private reconcile(items: HTMLElement[], previousCount: number, previousFirst: HTMLElement | null): void {
    if (this.flushPendingScrollTo()) return
    if (previousCount === 0) {
      if (this.applyDefaultPosition()) return
      if (items.length > 0 && this.o.autoScroll() && this.scrollToEnd()) return
      if (items.length === 0) this.pending.set(false)
      this.commit()
      return
    }
    if (this.preserveScrollOnPrepend && previousFirst && items.indexOf(previousFirst) > 0) {
      this.restorePrepended()
      return
    }
    const isAnchor = (i: HTMLElement) => i.dataset['scrollAnchor'] === 'true'
    if (items.length > previousCount) {
      const added = items.slice(previousCount).filter(isAnchor)
      if (added.length) {
        // Following the live end, a batch of several turns keeps following; one new turn moves to the top.
        if (added.length > 1 && this.o.autoScroll() && this.mode === 'following-bottom') {
          this.scrollToEnd()
          return
        }
        this.scrollToElement(added[0], { align: 'start' }, true)
        this.handledAnchors.add(added[0])
        return
      }
    }
    if (items.length === previousCount) {
      // A row became an anchor in place (a streamed placeholder resolved to a turn).
      const anchor = items.find((i) => isAnchor(i) && !this.handledAnchors.has(i))
      if (anchor) {
        this.scrollToElement(anchor, { align: 'start' }, true)
        this.handledAnchors.add(anchor)
        return
      }
    }
    if (this.mode === 'following-bottom' && this.o.autoScroll()) this.scrollToEnd()
    else this.commit()
  }

  /** The viewport or a row changed size: a reply streaming in, an image loading. */
  resized(): void {
    if (this.mode === 'following-bottom' && this.o.autoScroll()) {
      this.scrollToEnd()
      return
    }
    // Hold the anchored turn at the reading line as content below it changes size.
    const previousSpacer = this.spacerHeight
    if (this.reanchor()) {
      // The reply has used up the tail spacer: the reader is at the live edge, so follow from here.
      // Requiring >0 → 0 keeps a turn taller than the viewport (placed with no spacer) held.
      if (this.o.autoScroll() && previousSpacer > 0 && this.spacerHeight === 0) this.scrollToEnd()
      return
    }
    this.scheduleCommit()
  }

  scrolled(): void {
    this.commit()
    this.capturePrependAnchor()
  }

  /** A wheel, touch or scroll key: the reader takes over from follow, anchor and jump. */
  userScrollIntent(): void {
    if (this.mode !== 'free-scrolling') {
      this.anchoredTurn = null
      this.mode = 'free-scrolling'
    }
  }

  register(messageId: string, el: HTMLElement): void {
    this.messages.set(messageId, el)
    if (this.pendingScrollTo?.messageId === messageId && this.pendingFrame === null) {
      this.pendingFrame = this.win.requestAnimationFrame(() => {
        this.pendingFrame = null
        if (this.flushPendingScrollTo()) this.capturePrependAnchor()
      })
    }
  }

  unregister(messageId: string, el: HTMLElement): void {
    if (this.messages.get(messageId) === el) this.messages.delete(messageId)
  }

  /** The autoScroll input changed: start following if the transcript is already at its end. */
  autoScrollChanged(): void {
    if (this.o.autoScroll() && this.itemCount > 0 && !this.measure().end) this.scrollToEnd()
    else this.commit()
  }
}

import { Component, signal, viewChild } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { IV_MESSAGE_SCROLLER_IMPORTS, IvMessageScroller } from '@inlaylab/ivorie/message-scroller'

@Component({
  imports: [IV_MESSAGE_SCROLLER_IMPORTS],
  template: `
    <iv-message-scroller id="root" class="h-80" [autoScroll]="autoScroll()" [defaultScrollPosition]="position()">
      <iv-message-scroller-viewport>
        <iv-message-scroller-content>
          @for (m of messages(); track m) {
            <iv-message-scroller-item [messageId]="m" [scrollAnchor]="m.startsWith('user')">{{ m }}</iv-message-scroller-item>
          }
        </iv-message-scroller-content>
      </iv-message-scroller-viewport>
      <button ivMessageScrollerButton id="end"></button>
      <button ivMessageScrollerButton id="start" direction="start">Back to top</button>
    </iv-message-scroller>
  `,
})
class Host {
  readonly scroller = viewChild.required(IvMessageScroller)
  autoScroll = signal(true)
  position = signal<'start' | 'end' | 'last-anchor'>('end')
  messages = signal(['a1', 'a2', 'a3'])
}

/**
 * jsdom has no layout. While a test runs: the viewport is 300px tall, each row 100px, the content as tall
 * as its rows, and scrollTo moves scrollTop and fires scroll.
 */
const scrollTo = vi.fn(function (this: HTMLElement, opts: ScrollToOptions) {
  this.scrollTop = opts.top ?? 0
  this.dispatchEvent(new Event('scroll'))
})
const slot = (el: Element) => el.getAttribute('data-slot')
const viewportOf = (el: Element) => el.closest('[data-slot="message-scroller-viewport"]') as HTMLElement
const rowsIn = (viewport: Element) => [...viewport.querySelectorAll('[data-slot="message-scroller-item"]')]
const proto = HTMLElement.prototype
const saved = {
  rect: proto.getBoundingClientRect,
  client: Object.getOwnPropertyDescriptor(Element.prototype, 'clientHeight')!,
  scroll: Object.getOwnPropertyDescriptor(Element.prototype, 'scrollHeight')!,
  scrollTo: Element.prototype.scrollTo,
}

beforeEach(() => {
  scrollTo.mockClear()
  proto.getBoundingClientRect = function (this: HTMLElement) {
    if (slot(this) === 'message-scroller-viewport') return { top: 0, bottom: 300, height: 300 } as DOMRect
    if (slot(this) === 'message-scroller-item') {
      const viewport = viewportOf(this)
      const top = rowsIn(viewport).indexOf(this) * 100 - viewport.scrollTop
      return { top, bottom: top + 100, height: 100 } as DOMRect
    }
    return saved.rect.call(this)
  }
  Object.defineProperty(Element.prototype, 'clientHeight', {
    configurable: true,
    get(this: Element) {
      return slot(this) === 'message-scroller-viewport' ? 300 : 0
    },
  })
  Object.defineProperty(Element.prototype, 'scrollHeight', {
    configurable: true,
    get(this: Element) {
      if (slot(this) !== 'message-scroller-viewport') return 0
      const spacer = this.querySelector<HTMLElement>('[data-message-scroller-spacer]')
      return Math.max(300, rowsIn(this).length * 100 + (spacer && !spacer.hidden ? parseFloat(spacer.style.height) || 0 : 0))
    },
  })
  Element.prototype.scrollTo = scrollTo as unknown as typeof Element.prototype.scrollTo
})

afterEach(() => {
  proto.getBoundingClientRect = saved.rect
  Object.defineProperty(Element.prototype, 'clientHeight', saved.client)
  Object.defineProperty(Element.prototype, 'scrollHeight', saved.scroll)
  Element.prototype.scrollTo = saved.scrollTo
})

function layout(el: HTMLElement) {
  return { viewport: el.querySelector('[data-slot="message-scroller-viewport"]') as HTMLElement }
}

async function render(setup?: (h: Host) => void) {
  const fixture = TestBed.createComponent(Host)
  setup?.(fixture.componentInstance)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  return { fixture, el, host: fixture.componentInstance }
}

describe('IvMessageScroller', () => {
  it('marks up a labelled region over a log, rows with ids, and a hidden tail spacer', async () => {
    const { el } = await render()
    const viewport = el.querySelector('[data-slot="message-scroller-viewport"]')!
    expect([viewport.getAttribute('role'), viewport.getAttribute('aria-label'), viewport.getAttribute('tabindex')]).toEqual(['region', 'Messages', '0'])
    const content = el.querySelector('[data-slot="message-scroller-content"]')!
    expect([content.getAttribute('role'), content.getAttribute('aria-relevant')]).toEqual(['log', 'additions'])
    const spacer = content.querySelector('[data-message-scroller-spacer]') as HTMLElement
    expect(spacer.hidden).toBe(true)
    expect(spacer.getAttribute('aria-hidden')).toBe('true')
    const item = el.querySelector('[data-message-id="a1"]') as HTMLElement
    expect(item.dataset['scrollAnchor']).toBe('false')
    expect(el.querySelector('#root')!.classList).toContain('h-80')
    await expect(el).toHaveNoViolations()
  })

  it('drops the pending-scroll hold once the opening position applies, or when there is nothing to scroll', async () => {
    // The opening position applies during the render. No frame to wait for: a stalled global one hung CI.
    const { el } = await render()
    expect(el.querySelector('#root')!.hasAttribute('data-pending-scroll')).toBe(false)
    const empty = await render((h) => h.messages.set([]))
    expect(empty.el.querySelector('#root')!.hasAttribute('data-pending-scroll')).toBe(false)
  })

  it('keeps a scroll button inert and out of the tab order while there is nothing to scroll to', async () => {
    const { el } = await render()
    const end = el.querySelector('#end') as HTMLButtonElement
    expect(end.dataset['active']).toBe('false')
    expect(end.hasAttribute('inert')).toBe(true)
    expect(end.tabIndex).toBe(-1)
    expect(end.type).toBe('button')
    expect(end.querySelector('.sr-only')!.textContent).toBe('Scroll to end')
    expect(el.querySelector('#start')!.textContent!.trim()).toBe('Back to top')
  })

  it('follows new rows at the end, and stops following once the reader scrolls', async () => {
    const { el, host, fixture } = await render((h) => h.messages.set(['a1', 'a2', 'a3', 'a4', 'a5']))
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 200, behavior: 'auto' })
    host.messages.update((m) => [...m, 'a6'])
    await fixture.whenStable()
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 300, behavior: 'auto' })
    scrollTo.mockClear()
    const viewport = el.querySelector('[data-slot="message-scroller-viewport"]') as HTMLElement
    viewport.dispatchEvent(new WheelEvent('wheel'))
    viewport.scrollTop = 100
    viewport.dispatchEvent(new Event('scroll'))
    // Past the 180ms autoscrolling clear: that state change must not scroll on its own.
    await new Promise((r) => setTimeout(r, 250))
    await fixture.whenStable()
    host.messages.update((m) => [...m, 'a7'])
    await fixture.whenStable()
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('activates the end button when content is hidden below, and scrolls there smoothly on click', async () => {
    const { el, host, fixture } = await render((h) => {
      h.autoScroll.set(false)
      h.position.set('start')
      h.messages.set(['a1', 'a2', 'a3', 'a4', 'a5'])
    })
    const { viewport } = layout(el)
    viewport.dispatchEvent(new Event('scroll'))
    await fixture.whenStable()
    const end = el.querySelector('#end') as HTMLButtonElement
    expect(end.dataset['active']).toBe('true')
    expect(el.querySelector('#root')!.getAttribute('data-scrollable')).toBe('end')
    end.click()
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 200, behavior: 'smooth' })
    expect(host.scroller()).toBeInstanceOf(IvMessageScroller)
  })

  it('scrollToMessage puts the row at the top; an unknown id does nothing', async () => {
    const { host } = await render((h) => {
      h.autoScroll.set(false)
      h.position.set('start')
      h.messages.set(['a1', 'a2', 'a3', 'a4', 'a5'])
    })
    expect(host.scroller().scrollToMessage('a3')).toBe(true)
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 200, behavior: 'auto' })
    expect(host.scroller().scrollToMessage('nope')).toBe(false)
  })

  it('a new anchored turn moves to the top, holding the previous one in view above it', async () => {
    const { host, fixture } = await render((h) => h.messages.set(['a1', 'a2', 'a3', 'a4']))
    host.messages.update((m) => [...m, 'user-5'])
    await fixture.whenStable()
    // Row 5 starts at 400; the 64px peek of the previous row stays above it. A tail spacer makes room.
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 336, behavior: 'auto' })
  })
})

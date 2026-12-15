import { ApplicationRef, Component, EnvironmentInjector, ErrorHandler, PLATFORM_ID, createEnvironmentInjector } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { IvToastContainer, provideIvToast, type ToastPosition } from './toast-container'
import { IvToastService } from './toast.service'

@Component({
  imports: [IvToastContainer],
  template: `<iv-toast-container />`,
})
class Host {}

describe('IvToastService + IvToastContainer', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    document.querySelectorAll('iv-toast-container').forEach((el) => el.remove())
  })

  async function render() {
    const fixture = TestBed.createComponent(Host)
    fixture.detectChanges()
    const service = TestBed.inject(IvToastService)
    const flush = async (ms = 0) => {
      await vi.advanceTimersByTimeAsync(ms)
      fixture.detectChanges()
    }
    const toasts = () => [...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-slot="toast"]')]
    return { fixture, service, flush, toasts }
  }

  it('show() renders one toast with the cn-toast hook; toasts signal follows', async () => {
    const { service, flush, toasts } = await render()
    service.show('Saved', 'success')
    await flush()
    expect(toasts().length).toBe(1)
    expect(toasts()[0].classList).toContain('cn-toast')
    expect(toasts()[0].dataset['variant']).toBe('success')
    expect(service.toasts().map((t) => t.message)).toEqual(['Saved'])
  })

  it('a toast is a popover card, as shadcn sets Sonner: the variant marks only its icon, so themes style the card', async () => {
    const { service, flush, toasts } = await render()
    service.show('Saved', 'success')
    service.show('Failed', 'destructive')
    await flush()
    for (const t of toasts()) {
      expect(t.className).toContain('bg-popover')
      expect(t.className).not.toMatch(/\b(bg|border|text)-(emerald|red|amber|sky)-/)
    }
    expect(toasts()[1].querySelector('svg')!.getAttribute('class')).toContain('text-destructive')
  })

  it('toasts stack as a deck, newest in front; hover or focus spreads them by their real heights', async () => {
    const { service, flush, fixture } = await render()
    service.show('One', 'info')
    service.show('Two', 'info')
    service.show('Three', 'info')
    await flush()
    const hosts = [...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('iv-toast')]
    expect(hosts.map((h) => h.style.getPropertyValue('--i'))).toEqual(['2', '1', '0'])
    expect(hosts[2].style.zIndex > hosts[0].style.zIndex).toBe(true)
    const front = hosts[2].getBoundingClientRect().height
    // The one behind the front toast spreads up by the front toast's height and the gap.
    expect(parseFloat(hosts[1].style.getPropertyValue('--y'))).toBeCloseTo(front + 8, 0)
    expect(fixture.nativeElement.querySelector('[role="region"]').className).toContain('group/toaster')
  })

  it('container is a Notifications region without its own live region (toasts announce once)', async () => {
    const { fixture } = await render()
    const region = fixture.nativeElement.querySelector('[role="region"]') as HTMLElement
    expect(region.getAttribute('aria-label')).toBe('Notifications')
    expect(region.hasAttribute('aria-live')).toBe(false)
  })

  it('auto-dismisses after duration; duration 0 stays', async () => {
    const { service, flush, toasts } = await render()
    service.show('A', 'info', { duration: 1000 })
    service.show('B', 'info', { duration: 0 })
    await flush(999)
    expect(toasts().length).toBe(2)
    await flush(1)
    expect(toasts().map((t) => t.textContent!.trim())).toEqual(['B'])
    await flush(60_000)
    expect(toasts().length).toBe(1)
  })

  it('dismiss() and dismissAll() clear timers; dismiss(unknown) does not throw', async () => {
    const { service, flush, toasts } = await render()
    const id = service.show('A', 'info')
    service.show('B', 'info')
    service.dismiss(id)
    service.dismissAll()
    // A live timer would call dismiss() when it fires.
    const dismiss = vi.spyOn(service, 'dismiss')
    await flush(60_000)
    expect(dismiss).not.toHaveBeenCalled()
    expect(() => service.dismiss('nope')).not.toThrow()
    expect(toasts()).toEqual([])
  })

  it('destroying the service mid-delay is silent', async () => {
    const env = createEnvironmentInjector([IvToastService], TestBed.inject(EnvironmentInjector))
    const service = env.get(IvToastService)
    const dismiss = vi.spyOn(service, 'dismiss')
    service.show('A', 'info', { duration: 1000 })
    env.destroy()
    await vi.advanceTimersByTimeAsync(2000)
    expect(dismiss).not.toHaveBeenCalled()
  })

  it('destructive is an assertive alert; others are polite status', async () => {
    const { service, flush, toasts } = await render()
    service.show('Failed', 'destructive')
    service.show('Done', 'success')
    await flush()
    const [bad, good] = toasts()
    expect(bad.getAttribute('role')).toBe('alert')
    expect(bad.getAttribute('aria-live')).toBe('assertive')
    expect(good.getAttribute('role')).toBe('status')
    expect(good.getAttribute('aria-live')).toBe('polite')
    expect(good.querySelector('button')!.getAttribute('aria-label')).toBe('Dismiss')
  })

  it('HTML in message is sanitized', async () => {
    const { service, flush, toasts } = await render()
    service.show('<b>Hi</b><img src=x onerror=alert(1)><script>alert(2)</script>', 'info')
    await flush()
    const el = toasts()[0]
    expect(el.querySelector('b')!.textContent).toBe('Hi')
    expect(el.querySelector('img')!.hasAttribute('onerror')).toBe(false)
    expect(el.querySelector('script')).toBeNull()
  })

  it('ids are unique across 100 show() calls', async () => {
    const service = TestBed.inject(IvToastService)
    const ids = Array.from({ length: 100 }, () => service.show('x', 'info', { duration: 0 }))
    expect(new Set(ids).size).toBe(100)
  })

  it('description renders under the message', async () => {
    const { service, flush, toasts } = await render()
    service.show('Event created', 'success', { description: 'Friday, Nov 28 at 9:00' })
    await flush()
    expect(toasts()[0].querySelector('[data-slot="toast-description"]')!.textContent).toBe('Friday, Nov 28 at 9:00')
  })

  it('action closes the toast, then runs its callback', async () => {
    const { service, flush, toasts } = await render()
    const undo = vi.fn()
    service.show('Message archived', 'info', { action: { label: 'Undo', onClick: undo } })
    await flush()
    const button = toasts()[0].querySelector<HTMLButtonElement>('[data-slot="toast-action"]')!
    expect(button.textContent!.trim()).toBe('Undo')
    button.click()
    await flush()
    expect(undo).toHaveBeenCalledOnce()
    expect(toasts()).toEqual([])
  })

  it('the toast still closes when the action callback throws', async () => {
    const handled: unknown[] = []
    TestBed.configureTestingModule({ rethrowApplicationErrors: false, providers: [{ provide: ErrorHandler, useValue: { handleError: (e: unknown) => handled.push(e) } }] })
    const { service, flush, toasts } = await render()
    service.show('Message archived', 'info', {
      action: {
        label: 'Undo',
        onClick: () => {
          throw new Error('boom')
        },
      },
    })
    await flush()
    const button = toasts()[0].querySelector<HTMLButtonElement>('[data-slot="toast-action"]')!
    button.click()
    await flush()
    expect(handled).toHaveLength(1)
    expect(toasts()).toEqual([])
  })

  it('a toast with an action stays at least 10 s; an explicit duration wins', async () => {
    const { service } = await render()
    const action = { label: 'Undo', onClick: () => {} }
    service.show('Saved', 'success', { action })
    service.show('Quick', 'success', { action, duration: 1000 })
    vi.advanceTimersByTime(9000)
    expect(service.toasts().map((t) => t.message)).toEqual(['Saved'])
    vi.advanceTimersByTime(1000)
    expect(service.toasts()).toEqual([])
  })

  it('pause() holds the timer, resume() runs the rest; unknown ids and duration 0 do nothing', async () => {
    const { service } = await render()
    const id = service.show('Saved', 'success', { action: { label: 'Undo', onClick: () => {} } })
    vi.advanceTimersByTime(4000)
    service.pause(id)
    vi.advanceTimersByTime(20000)
    expect(service.toasts().map((t) => t.id)).toEqual([id])
    service.resume(id)
    vi.advanceTimersByTime(5900)
    expect(service.toasts().map((t) => t.id)).toEqual([id])
    vi.advanceTimersByTime(100)
    expect(service.toasts()).toEqual([])
    const stay = service.show('Stay', 'info', { duration: 0 })
    service.pause('nope')
    service.resume('nope')
    service.resume(stay)
    vi.advanceTimersByTime(60000)
    expect(service.toasts().map((t) => t.id)).toEqual([stay])
  })

  it('hover or focus inside a toast pauses it (WCAG 2.2.1); leaving resumes', async () => {
    const { service, flush, toasts } = await render()
    service.show('Saved', 'success', { action: { label: 'Undo', onClick: () => {} } })
    await flush()
    const el = toasts()[0]
    el.dispatchEvent(new PointerEvent('pointerenter'))
    await flush(30000)
    expect(toasts().length).toBe(1)
    const undo = el.querySelector<HTMLButtonElement>('[data-slot="toast-action"]')!
    undo.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    el.dispatchEvent(new PointerEvent('pointerleave'))
    await flush(30000)
    expect(toasts().length).toBe(1)
    undo.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))
    await flush(10000)
    expect(toasts().length).toBe(0)
  })

  it('close button dismisses', async () => {
    const { service, flush, toasts } = await render()
    service.show('A', 'info')
    await flush()
    toasts()[0].querySelector<HTMLButtonElement>('button[aria-label="Dismiss"]')!.click()
    await flush()
    expect(toasts()).toEqual([])
  })

  it('axe passes', async () => {
    const { fixture, service, flush } = await render()
    service.show('Saved', 'success')
    service.show('Failed', 'destructive')
    await flush()
    vi.useRealTimers()
    await expect(fixture.nativeElement).toHaveNoViolations()
  })
})

describe('toast loading, update and promise()', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    document.querySelectorAll('iv-toast-container').forEach((el) => el.remove())
  })

  async function render() {
    const fixture = TestBed.createComponent(Host)
    fixture.detectChanges()
    const service = TestBed.inject(IvToastService)
    const flush = async (ms = 0) => {
      await vi.advanceTimersByTimeAsync(ms)
      fixture.detectChanges()
    }
    const toasts = () => [...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-slot="toast"]')]
    return { fixture, service, flush, toasts }
  }

  it('loading() shows a spinning icon, is polite, and stays until changed or closed', async () => {
    const { service, flush, toasts } = await render()
    service.loading('Saving')
    await flush(60_000)
    expect(toasts().length).toBe(1)
    expect(toasts()[0].dataset['variant']).toBe('loading')
    expect(toasts()[0].getAttribute('role')).toBe('status')
    expect(toasts()[0].querySelector('svg')!.getAttribute('class')).toContain('animate-spin')
  })

  it('update() changes an open toast and starts the new variant timer; an unknown id does nothing', async () => {
    const { service, flush, toasts } = await render()
    const id = service.loading('Saving')
    service.update(id, { message: 'Saved', variant: 'success' })
    await flush()
    expect(toasts().map((t) => [t.textContent!.trim(), t.dataset['variant']])).toEqual([['Saved', 'success']])
    await flush(3000)
    expect(toasts()).toEqual([])
    expect(() => service.update('nope', { message: 'x' })).not.toThrow()
    expect(service.toasts()).toEqual([])
  })

  it('promise(): loading, then the same toast shows success with the result', async () => {
    const { service, flush, toasts } = await render()
    let done!: (v: number) => void
    const id = service.promise(new Promise<number>((r) => (done = r)), { loading: 'Uploading', success: (n) => `${n} files uploaded`, error: 'Upload failed' })
    await flush()
    expect(service.toasts().map((t) => [t.id, t.variant, t.message])).toEqual([[id, 'loading', 'Uploading']])
    done(3)
    await flush()
    expect(service.toasts().map((t) => [t.id, t.variant, t.message])).toEqual([[id, 'success', '3 files uploaded']])
    expect(toasts().length).toBe(1)
  })

  it('promise(): a rejection shows the error, and is handled', async () => {
    const { service, flush } = await render()
    service.promise(Promise.reject(new Error('disk full')), { loading: 'Uploading', success: 'Done', error: (e) => `Failed: ${(e as Error).message}` })
    await flush()
    expect(service.toasts().map((t) => [t.variant, t.message])).toEqual([['destructive', 'Failed: disk full']])
  })

  it('promise(): a duration applies to the result, not to the wait', async () => {
    const { service, flush } = await render()
    let done!: () => void
    service.promise(new Promise<void>((r) => (done = r)), { loading: 'Saving', success: 'Saved', error: 'Failed' }, { duration: 4000 })
    await flush(6000)
    expect(service.toasts().map((t) => [t.variant, t.message])).toEqual([['loading', 'Saving']])
    done()
    await flush()
    expect(service.toasts().map((t) => [t.variant, t.message, t.duration])).toEqual([['success', 'Saved', 4000]])
  })

  it('promise(): a success text that throws shows the error instead of spinning on', async () => {
    const { service, flush } = await render()
    service.promise(Promise.resolve({} as { name?: string }), { loading: 'Saving', success: (r) => `Saved ${r.name!.toUpperCase()}`, error: 'Failed' })
    await flush()
    expect(service.toasts().map((t) => [t.variant, t.message])).toEqual([['destructive', 'Failed']])
  })

  it('promise(): an error comes as a new alert, so screen readers announce it', async () => {
    const { service, flush, toasts } = await render()
    let fail!: (e: unknown) => void
    service.promise(new Promise<void>((_, r) => (fail = r)), { loading: 'Saving', success: 'Saved', error: 'Failed' })
    await flush()
    const loading = toasts()[0]
    fail(new Error('x'))
    await flush()
    expect(toasts().length).toBe(1)
    expect(toasts()[0].getAttribute('role')).toBe('alert')
    expect(toasts()[0]).not.toBe(loading)
  })

  it('promise(): a toast closed while it waits does not come back', async () => {
    const { service, flush } = await render()
    let done!: () => void
    const id = service.promise(new Promise<void>((r) => (done = r)), { loading: 'Uploading', success: 'Done', error: 'Failed' })
    service.dismiss(id)
    done()
    await flush()
    expect(service.toasts()).toEqual([])
  })
})

@Component({
  imports: [IvToastContainer],
  template: `<button id="before">Archive</button><iv-toast-container [position]="position" />`,
})
class PlacedHost {
  position: ToastPosition = 'bottom-right'
}

describe('toast position, swipe and focus', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    document.querySelectorAll('iv-toast-container').forEach((el) => el.remove())
  })

  async function render(position: ToastPosition = 'bottom-right') {
    const fixture = TestBed.createComponent(PlacedHost)
    fixture.componentInstance.position = position
    document.body.appendChild(fixture.nativeElement)
    fixture.detectChanges()
    const service = TestBed.inject(IvToastService)
    const flush = async (ms = 0) => {
      await vi.advanceTimersByTimeAsync(ms)
      fixture.detectChanges()
    }
    const root = fixture.nativeElement as HTMLElement
    const region = () => root.querySelector<HTMLElement>('[role="region"]')!
    const toasts = () => [...root.querySelectorAll<HTMLElement>('[data-slot="toast"]')]
    return { fixture, service, flush, region, toasts, root }
  }

  /** A drag from 0, 0 by (dx, dy), taking ms. */
  async function drag(el: HTMLElement, dx: number, dy: number, ms: number, flush: (ms?: number) => Promise<void>, target: HTMLElement = el) {
    target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, clientX: 0, clientY: 0, button: 0 }))
    await flush(ms)
    el.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 1, clientX: dx, clientY: dy }))
    el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1, clientX: dx, clientY: dy }))
    await flush()
  }

  it('bottom-right is the default: the stack sits at the bottom right and grows up', async () => {
    const { region, service, flush, root } = await render()
    service.show('A', 'info')
    await flush()
    expect(region().className).toMatch(/\bbottom-4\b/)
    expect(region().className).toContain('sm:right-6')
    expect(region().style.getPropertyValue('--iv-toast-dir')).toBe('-1')
    expect(root.querySelector('iv-toast')!.className).toContain('self-end')
  })

  it('a top position sits at the top and grows down; center and left place it across', async () => {
    for (const [position, across] of [['top-center', 'sm:left-1/2'], ['top-left', 'sm:left-6']] as const) {
      const { region, service, flush, root, fixture } = await render(position)
      service.show('A', 'info')
      await flush()
      expect(region().className).toMatch(/\btop-4\b/)
      expect(region().className).toContain(across)
      expect(region().style.getPropertyValue('--iv-toast-dir')).toBe('1')
      expect(root.querySelector('iv-toast')!.className).toContain('self-start')
      service.dismissAll()
      fixture.destroy()
    }
  })

  it('provideIvToast({ position }) places the container it mounts', async () => {
    vi.useRealTimers()
    TestBed.configureTestingModule({ providers: [provideIvToast({ position: 'top-left' })] })
    TestBed.inject(EnvironmentInjector)
    await TestBed.inject(ApplicationRef).whenStable()
    TestBed.tick()
    expect(document.querySelector('iv-toast-container [role="region"]')!.className).toContain('sm:left-6')
  })

  it('a drag of 45 px or more toward the edge closes the toast', async () => {
    const { service, flush, toasts } = await render()
    service.show('A', 'info')
    await flush()
    await drag(toasts()[0], 60, 0, 500, flush)
    expect(service.toasts()).toEqual([])
  })

  it('a short, slow drag snaps back; a drag away from the edge does nothing', async () => {
    const { service, flush, toasts } = await render()
    service.show('A', 'info')
    await flush()
    await drag(toasts()[0], 20, 0, 500, flush)
    await drag(toasts()[0], -200, 0, 500, flush)
    expect(service.toasts().length).toBe(1)
    expect(toasts()[0].style.translate).toBe('')
  })

  it('a quick flick closes it before 45 px', async () => {
    const { service, flush, toasts } = await render()
    service.show('A', 'info')
    await flush()
    await drag(toasts()[0], 20, 0, 20, flush)
    expect(service.toasts()).toEqual([])
  })

  it('top-center swipes up; bottom-left swipes left', async () => {
    for (const [position, dx, dy] of [['top-center', 0, -60], ['bottom-left', -60, 0]] as const) {
      const { service, flush, toasts, fixture } = await render(position)
      service.show('A', 'info')
      await flush()
      await drag(toasts()[0], dx, dy, 500, flush)
      expect(service.toasts()).toEqual([])
      fixture.destroy()
    }
  })

  it('a press on a button is a click, not a drag', async () => {
    const { service, flush, toasts } = await render()
    service.show('A', 'info')
    await flush()
    const close = toasts()[0].querySelector<HTMLElement>('button[aria-label="Dismiss"]')!
    await drag(toasts()[0], 60, 0, 500, flush, close)
    expect(service.toasts().length).toBe(1)
  })

  it('a drag pauses the timer', async () => {
    const { service, flush, toasts } = await render()
    service.show('A', 'info', { duration: 1000 })
    await flush()
    toasts()[0].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, clientX: 0, clientY: 0, button: 0 }))
    await flush(5000)
    expect(service.toasts().length).toBe(1)
  })

  it('after an action, focus goes back to where it was before the toaster', async () => {
    const { service, flush, toasts, root } = await render()
    const before = root.querySelector<HTMLButtonElement>('#before')!
    before.focus()
    service.show('Archived', 'info', { action: { label: 'Undo', onClick: () => {} } })
    await flush()
    const undo = toasts()[0].querySelector<HTMLButtonElement>('[data-slot="toast-action"]')!
    undo.focus()
    expect(document.activeElement).toBe(undo)
    undo.click()
    await flush()
    expect(document.activeElement).toBe(before)
  })

  it('the close button returns focus too; an element gone from the page is skipped', async () => {
    const { service, flush, toasts, root } = await render()
    const before = root.querySelector<HTMLButtonElement>('#before')!
    before.focus()
    service.show('A', 'info')
    service.show('B', 'info')
    await flush()
    const closeOf = (i: number) => toasts()[i].querySelector<HTMLButtonElement>('button[aria-label="Dismiss"]')!
    closeOf(1).focus()
    closeOf(1).click()
    await flush()
    expect(document.activeElement).toBe(before)
    closeOf(0).focus()
    before.remove()
    expect(() => closeOf(0).click()).not.toThrow()
  })

  it('focus also goes back when code closes the focused toast', async () => {
    const { service, flush, toasts, root } = await render()
    const before = root.querySelector<HTMLButtonElement>('#before')!
    before.focus()
    service.show('A', 'info')
    await flush()
    toasts()[0].querySelector<HTMLButtonElement>('button[aria-label="Dismiss"]')!.focus()
    service.dismissAll()
    await flush()
    expect(document.activeElement).toBe(before)
  })

  it('focus from nowhere does not send it back to an older place', async () => {
    const { service, flush, toasts, root } = await render()
    const before = root.querySelector<HTMLButtonElement>('#before')!
    const closeOf = (i: number) => toasts()[i].querySelector<HTMLButtonElement>('button[aria-label="Dismiss"]')!
    before.focus()
    service.show('A', 'info')
    await flush()
    closeOf(0).focus()
    closeOf(0).click()
    await flush()
    expect(document.activeElement).toBe(before)
    before.blur()
    service.show('B', 'info')
    await flush()
    closeOf(0).focus()
    closeOf(0).click()
    await flush()
    expect(document.activeElement).not.toBe(before)
  })
})

describe('provideIvToast', () => {
  afterEach(() => document.querySelectorAll('iv-toast-container').forEach((el) => el.remove()))

  it('mounts exactly one container in the browser', async () => {
    TestBed.configureTestingModule({ providers: [provideIvToast()] })
    TestBed.inject(EnvironmentInjector)
    await TestBed.inject(ApplicationRef).whenStable()
    TestBed.tick()
    expect(document.querySelectorAll('iv-toast-container').length).toBe(1)
    TestBed.inject(IvToastService).show('Hi', 'info')
    TestBed.tick()
    expect(document.querySelector('iv-toast-container [data-slot="toast"]')!.textContent).toContain('Hi')
  })

  it('does not mount a second container next to a manual one', async () => {
    TestBed.configureTestingModule({ providers: [provideIvToast()] })
    const fixture = TestBed.createComponent(Host)
    document.body.appendChild(fixture.nativeElement)
    fixture.detectChanges()
    await TestBed.inject(ApplicationRef).whenStable()
    TestBed.tick()
    expect(document.querySelectorAll('iv-toast-container').length).toBe(1)
  })

  it('mounts nothing on the server', async () => {
    TestBed.configureTestingModule({ providers: [provideIvToast(), { provide: PLATFORM_ID, useValue: 'server' }] })
    TestBed.inject(EnvironmentInjector)
    await TestBed.inject(ApplicationRef).whenStable()
    TestBed.tick()
    expect(document.querySelectorAll('iv-toast-container').length).toBe(0)
  })
})

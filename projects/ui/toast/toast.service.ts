import { DestroyRef, Injectable, Signal, inject, signal } from '@angular/core'
import { toObservable } from '@angular/core/rxjs-interop'
import { Observable } from 'rxjs'
import { IvIdGenerator } from '@inlaylab/ivorie/core'

export type ToastVariant = 'success' | 'destructive' | 'info' | 'warning' | 'loading'

/** A button in the toast: runs onClick, then the toast closes. */
export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastItem {
  id: string
  message: string
  variant: ToastVariant
  icon?: string
  duration: number
  /** A second, quieter line under the message. Plain text. */
  description?: string
  action?: ToastAction
}

export interface ToastOptions {
  icon?: string
  duration?: number
  description?: string
  action?: ToastAction
}

/** The texts of `promise()`: loading while it waits, then success or error. A function gets the result or the reason. */
export interface ToastPromiseMessages<T> {
  loading: string
  success: string | ((value: T) => string)
  error: string | ((reason: unknown) => string)
}

const DEFAULT_DURATION: Record<ToastVariant, number> = {
  success: 3000,
  destructive: 10000,
  warning: 6000,
  info: 5000,
  // Stays until update() or dismiss(): the work it shows has no known end.
  loading: 0,
}

@Injectable({ providedIn: 'root' })
export class IvToastService {
  private readonly ids = inject(IvIdGenerator)
  private readonly _toasts = signal<ToastItem[]>([])
  readonly toasts: Signal<ToastItem[]> = this._toasts.asReadonly()
  readonly toasts$: Observable<ToastItem[]> = toObservable(this._toasts)

  /** Per toast: the running timeout (null while paused), the time left and when it last started. */
  private readonly timers = new Map<string, { handle: ReturnType<typeof setTimeout> | null; left: number; since: number }>()
  /** Toasts the user holds (hover, focus, drag): update() must not start their timer. */
  private readonly held = new Set<string>()

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clearTimers())
  }

  show(message: string, variant: ToastVariant, opts: ToastOptions = {}): string {
    const id = this.ids.next('iv-toast')
    // An action (Undo) needs time to reach by keyboard or screen reader; the toast also pauses while
    // hovered or focused (pause/resume), so the timer never runs out under the user: WCAG 2.2.1.
    const duration = opts.duration ?? Math.max(DEFAULT_DURATION[variant], opts.action ? 10000 : 0)
    const item: ToastItem = { id, message, variant, icon: opts.icon, duration, description: opts.description, action: opts.action }
    this._toasts.update((list) => [...list, item])

    if (duration > 0) this.timers.set(id, { handle: null, left: duration, since: 0 })
    this.resume(id)
    return id
  }

  /** A toast with a spinner that stays until it is updated or closed. */
  loading(message: string, opts: ToastOptions = {}): string {
    return this.show(message, 'loading', opts)
  }

  /**
   * Changes an open toast. A new variant brings its own duration, and the timer starts again.
   * Does nothing when the toast is closed.
   */
  update(id: string, patch: ToastOptions & { message?: string; variant?: ToastVariant }): void {
    const old = this._toasts().find((t) => t.id === id)
    if (!old) return
    const variant = patch.variant ?? old.variant
    const action = 'action' in patch ? patch.action : old.action
    const duration = patch.duration ?? Math.max(DEFAULT_DURATION[variant], action ? 10000 : 0)
    const next: ToastItem = { ...old, ...patch, id, variant, action, duration }
    this._toasts.update((list) => list.map((t) => (t.id === id ? next : t)))
    clearTimeout(this.timers.get(id)?.handle ?? undefined)
    this.timers.delete(id)
    if (duration > 0) this.timers.set(id, { handle: null, left: duration, since: 0 })
    if (!this.held.has(id)) this.resume(id)
  }

  /** Shows a loading toast, then turns the same toast into success or error when the promise settles. Returns its id. */
  promise<T>(promise: Promise<T>, messages: ToastPromiseMessages<T>, opts: ToastOptions = {}): string {
    // The wait has no known end, so a duration applies to the result only.
    const id = this.loading(messages.loading, { ...opts, duration: undefined })
    const text = <V>(m: string | ((v: V) => string), v: V) => (typeof m === 'function' ? m(v) : m)
    const failed = (reason: unknown) => {
      try {
        this.update(id, { message: text(messages.error, reason), variant: 'destructive', duration: opts.duration })
      } catch {
        this.dismiss(id)
      }
    }
    promise.then((value) => {
      let message: string
      try {
        message = text(messages.success, value)
      } catch (e) {
        return failed(e)
      }
      this.update(id, { message, variant: 'success', duration: opts.duration })
    }, failed)
    return id
  }

  /** Stops the toast's timer, keeping the time left. Hover and focus in `<iv-toast>` call it. */
  pause(id: string): void {
    this.held.add(id)
    const t = this.timers.get(id)
    if (!t?.handle) return
    clearTimeout(t.handle)
    t.handle = null
    t.left -= Date.now() - t.since
  }

  /** Runs the rest of a paused timer. */
  resume(id: string): void {
    this.held.delete(id)
    const t = this.timers.get(id)
    if (!t || t.handle) return
    t.since = Date.now()
    t.handle = setTimeout(() => this.dismiss(id), Math.max(0, t.left))
  }

  dismiss(id: string): void {
    clearTimeout(this.timers.get(id)?.handle ?? undefined)
    this.timers.delete(id)
    this.held.delete(id)
    this._toasts.update((list) => list.filter((t) => t.id !== id))
  }

  dismissAll(): void {
    this.clearTimers()
    this._toasts.set([])
  }

  private clearTimers() {
    this.timers.forEach((t) => clearTimeout(t.handle ?? undefined))
    this.timers.clear()
    this.held.clear()
  }
}

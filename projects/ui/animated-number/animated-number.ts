import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  LOCALE_ID,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  linkedSignal,
  numberAttribute,
  untracked,
} from '@angular/core'
import { cn, ivReducedMotion, ivWhileVisible } from '@inlaylab/ivorie/core'

/**
 * A number that counts to its new value. The server renders the final number, and screen readers read it.
 * With `from`, a number below the screen counts up once when it comes into view.
 */
@Component({
  selector: 'iv-animated-number',
  host: { 'data-slot': 'animated-number', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span aria-hidden="true">{{ shown() }}</span><span class="sr-only">{{ final() }}</span>`,
})
export class IvAnimatedNumber {
  private readonly locale = inject(LOCALE_ID)
  private readonly doc = (inject(ElementRef).nativeElement as HTMLElement).ownerDocument

  readonly value = input.required({ transform: numberAttribute })
  /** Where the first count starts. Without it only later changes count. */
  readonly from = input<number>()
  readonly format = input<Intl.NumberFormatOptions>({})
  /** Milliseconds for one count. */
  readonly duration = input(800, { transform: numberAttribute })
  readonly class = input('')

  // Keeps the old number on screen until the count moves it.
  private readonly current = linkedSignal<number, number>({
    source: this.value,
    computation: (value, previous) => previous?.value ?? value,
  })
  private readonly formatter = computed(() => new Intl.NumberFormat(this.locale, this.format()))
  protected readonly final = computed(() => this.formatter().format(this.value()))
  protected readonly shown = computed(() => this.formatter().format(this.current()))
  protected readonly classes = computed(() => cn('tabular-nums', this.class()))

  private frame = 0

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement
    let stop: () => void = () => {}
    inject(DestroyRef).onDestroy(() => {
      stop()
      this.doc.defaultView?.cancelAnimationFrame?.(this.frame)
    })
    afterRenderEffect(() => {
      const to = this.value()
      untracked(() => this.count(this.current(), to))
    })
    afterNextRender(() => {
      const from = this.from()
      if (from === undefined || ivReducedMotion(this.doc)) return
      let first = true
      stop = ivWhileVisible(host, (visible) => {
        if (first && !visible) this.current.set(from)
        else if (!first && visible) this.count(from, this.value())
        // Already on screen when the page opened: leave it. Counted once: stop watching.
        if (visible) stop()
        first = false
      })
    })
  }

  private count(from: number, to: number): void {
    const win = this.doc.defaultView!
    win.cancelAnimationFrame(this.frame)
    if (from === to) return this.current.set(to)
    if (this.duration() <= 0 || ivReducedMotion(this.doc)) return this.current.set(to)
    // Steps keep the decimals of the target, so a count of whole things shows whole numbers.
    const scale = 10 ** (String(to).split('.')[1]?.length ?? 0)
    let start: number | undefined
    const step = (now: number) => {
      start ??= now
      const t = Math.min(1, (now - start) / this.duration())
      this.current.set(t === 1 ? to : Math.round((from + (to - from) * (1 - (1 - t) ** 3)) * scale) / scale)
      if (t < 1) this.frame = win.requestAnimationFrame(step)
    }
    this.frame = win.requestAnimationFrame(step)
  }
}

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
 * With `animation="roll"`, each digit is a column of 0 to 9 that slides to its value (CSS, no frames).
 */
@Component({
  selector: 'iv-animated-number',
  host: { 'data-slot': 'animated-number', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span aria-hidden="true">@if (animation() === 'roll') {
        <!-- Keyed from the right, so the ones column stays the ones column when the number grows. -->
        @for (part of parts(); track part.key) {
          @if (part.digit === undefined) {
            <span class="whitespace-pre">{{ part.text }}</span>
          } @else {
            <span class="inline-block h-[1lh] overflow-hidden align-bottom">
              <span
                data-slot="animated-number-digit"
                class="flex flex-col transition-[translate] ease-(--iv-ease-out) motion-reduce:transition-none"
                [style.translate]="'0 -' + part.digit + '0%'"
                [style.transition-duration.ms]="duration()"
              >
                @for (d of glyphs(); track $index) {
                  <span>{{ d }}</span>
                }
              </span>
            </span>
          }
        }
      } @else {{{ shown() }}}</span><span class="sr-only">{{ final() }}</span>
  `,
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
  /** `count` steps through the numbers between; `roll` slides each digit. */
  readonly animation = input<'count' | 'roll'>('count')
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
  /** The ten digits, 0 to 9, as the number's numbering system writes them (Latin, Arabic-Indic and others). */
  protected readonly glyphs = computed(() => {
    const numberingSystem = this.formatter().resolvedOptions().numberingSystem
    return [...new Intl.NumberFormat(this.locale, { numberingSystem, useGrouping: false }).format(9876543210)].reverse()
  })
  /** The shown number in parts: one per digit, and runs of other text (sign, groups, decimal, currency). */
  protected readonly parts = computed(() => {
    const chars = this.formatter()
      .formatToParts(this.current())
      .flatMap((p) => (p.type === 'integer' || p.type === 'fraction' ? [...p.value] : [p.value]))
    const glyphs = this.glyphs()
    return chars.map((text, i) => ({ key: chars.length - i, text, digit: glyphs.includes(text) ? glyphs.indexOf(text) : undefined }))
  })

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
    // Roll: CSS slides the digit columns, so the number jumps here.
    if (this.animation() === 'roll' || this.duration() <= 0 || ivReducedMotion(this.doc)) return this.current.set(to)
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

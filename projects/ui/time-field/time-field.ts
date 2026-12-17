import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  computed,
  forwardRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core'
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms'
import { cn } from '@inlaylab/ivorie/core'

type SegmentType = 'hour' | 'minute' | 'dayPeriod'

interface Segment {
  type: SegmentType | 'literal'
  text: string
  label: string
  now: number | null
  min: number
  max: number
}

interface Time {
  /** 0 to 23. */
  hour: number | null
  minute: number | null
  /** 12 h only: false is AM, true is PM. */
  pm: boolean | null
}

const LABELS: Record<SegmentType, string> = { hour: 'Hour', minute: 'Minute', dayPeriod: 'AM/PM' }
// React Aria's PageUp and PageDown steps.
const PAGE: Record<SegmentType, number> = { hour: 2, minute: 15, dayPeriod: 1 }
const EMPTY = '––'

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function parse(value: string | null | undefined): Time {
  const m = /^(\d{1,2}):(\d{2})/.exec(value ?? '')
  if (!m || +m[1] > 23 || +m[2] > 59) return { hour: null, minute: null, pm: null }
  return { hour: +m[1], minute: +m[2], pm: +m[1] >= 12 }
}

/** Steps `v` by `by` and wraps it into `min..max`. */
function wrap(v: number, by: number, min: number, max: number): number {
  const size = max - min + 1
  return ((((v - min + by) % size) + size) % size) + min
}

/**
 * A time as hour and minute segments, plus AM/PM where the locale uses a 12-hour clock. Each segment
 * is a spinbutton: arrow keys step, digits fill it. The value is `"HH:mm"` (24 h), like
 * `<input type="time">`, and null until every segment has a value.
 */
@Component({
  selector: 'iv-time-field',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => IvTimeField), multi: true }],
  host: {
    'data-slot': 'time-field',
    role: 'group',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '[attr.data-disabled]': 'isDisabled() || null',
    '[class]': 'classes()',
    '(focusout)': 'onFocusOut($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@for (s of segments(); track $index) {@if (s.type === 'literal') {<span aria-hidden="true" class="whitespace-pre">{{ s.text }}</span>} @else {<span
        role="spinbutton"
        class="cn-time-field-segment inline-block text-center tabular-nums outline-none"
        [attr.data-segment]="s.type"
        [attr.data-placeholder]="s.now === null || null"
        [attr.tabindex]="isDisabled() ? -1 : 0"
        [attr.aria-label]="s.label"
        [attr.aria-valuemin]="s.min"
        [attr.aria-valuemax]="s.max"
        [attr.aria-valuenow]="s.now"
        [attr.aria-valuetext]="s.now === null ? 'Empty' : s.text"
        [attr.aria-disabled]="isDisabled() || null"
        (keydown)="onKeydown($event, s)"
        (focus)="typed = ''"
      >{{ s.text }}</span>}}`,
})
export class IvTimeField implements ControlValueAccessor {
  readonly valueInput = input<string | null>(null, { alias: 'value' })
  /** 12 or 24. Default: what the locale uses. */
  readonly hourCycle = input<12 | 24>()
  /** BCP 47 tag. Default: `LOCALE_ID`. */
  readonly locale = input<string>()
  readonly disabled = input(false)
  readonly class = input('')

  /** Emits `"HH:mm"`, or null when a segment is cleared. */
  readonly valueChange = output<string | null>()

  private readonly localeId = inject(LOCALE_ID)
  private readonly _locale = computed(() => this.locale() ?? this.localeId)
  private readonly twelve = computed(() => {
    const own = this.hourCycle()
    if (own) return own === 12
    const cycle = new Intl.DateTimeFormat(this._locale(), { hour: 'numeric' }).resolvedOptions().hourCycle
    return cycle === 'h11' || cycle === 'h12'
  })
  private readonly format = computed(
    () => new Intl.DateTimeFormat(this._locale(), { timeStyle: 'short', hourCycle: this.twelve() ? 'h12' : 'h23', numberingSystem: 'latn' })
  )
  private readonly periods = computed(() =>
    [9, 21].map((h) => this.format().formatToParts(new Date(2000, 0, 1, h)).find((p) => p.type === 'dayPeriod')?.value ?? '')
  )

  private readonly time = linkedSignal<Time>(() => parse(this.valueInput()))
  private readonly formDisabled = signal(false)
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled())
  /** Digits typed into the focused segment. */
  protected typed = ''

  readonly value = computed(() => {
    const { hour, minute, pm } = this.time()
    return hour === null || minute === null || (this.twelve() && pm === null) ? null : `${pad(hour)}:${pad(minute)}`
  })

  /** The locale's own order and separators, such as "7:05 AM", "07:05" or "오전 7:05". */
  protected readonly segments = computed<Segment[]>(() => {
    const { hour, minute, pm } = this.time()
    const twelve = this.twelve()
    return this.format()
      .formatToParts(new Date(2000, 0, 1, 7, 5))
      .map((p): Segment => {
        if (p.type === 'hour') {
          const now = hour === null ? null : twelve ? hour % 12 || 12 : hour
          const text = now === null ? EMPTY : p.value.length === 2 ? pad(now) : String(now)
          return { type: 'hour', text, label: LABELS.hour, now, min: twelve ? 1 : 0, max: twelve ? 12 : 23 }
        }
        if (p.type === 'minute') {
          return { type: 'minute', text: minute === null ? EMPTY : pad(minute), label: LABELS.minute, now: minute, min: 0, max: 59 }
        }
        if (p.type === 'dayPeriod') {
          const now = pm === null ? null : +pm
          return { type: 'dayPeriod', text: now === null ? EMPTY : this.periods()[now], label: LABELS.dayPeriod, now, min: 0, max: 1 }
        }
        return { type: 'literal', text: p.value, label: '', now: null, min: 0, max: 0 }
      })
  })

  protected readonly classes = computed(() =>
    cn('cn-input cn-time-field inline-flex w-fit items-center', this.class())
  )

  private onChange: (v: string | null) => void = () => {}
  private onTouched = () => {}

  protected onKeydown(event: KeyboardEvent, s: Segment): void {
    if (this.isDisabled() || event.ctrlKey || event.metaKey || event.altKey) return
    const target = event.currentTarget as HTMLElement
    const type = s.type as SegmentType
    const k = event.key
    let next: number | null | undefined
    if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'PageUp' || k === 'PageDown') {
      const by = (k.endsWith('Up') ? 1 : -1) * (k.startsWith('Page') ? PAGE[type] : 1)
      next = s.now === null ? (by > 0 ? s.min : s.max) : wrap(s.now, by, s.min, s.max)
    } else if (k === 'Home' || k === 'End') {
      next = k === 'Home' ? s.min : s.max
    } else if (k === 'Backspace' || k === 'Delete') {
      next = null
      this.typed = ''
    } else if (k === 'ArrowLeft' || k === 'ArrowRight') {
      event.preventDefault()
      this.move(target, k === 'ArrowLeft' ? -1 : 1)
      return
    } else if (type === 'dayPeriod' && k.length === 1) {
      const key = k.toLowerCase()
      const [am, pm] = this.periods().map((p) => p.charAt(0).toLowerCase())
      next = key === 'a' || key === am ? 0 : key === 'p' || key === pm ? 1 : undefined
      if (next !== undefined) this.move(target, 1)
    } else if (/^\d$/.test(k) && type !== 'dayPeriod') {
      // Keep typing into the segment while one more digit could still fit (React Aria).
      let digits = this.typed + k
      if (Number(digits) > s.max) digits = k
      const n = Number(digits)
      this.typed = digits
      if (n >= s.min) next = n
      else next = undefined
      if (digits.length >= 2 || n * 10 > s.max) {
        this.typed = ''
        this.move(target, 1)
      }
    }
    if (k.length === 1 || /^(Arrow|Page|Home|End|Backspace|Delete)/.test(k)) event.preventDefault()
    if (next !== undefined) this.setSegment(type, next)
  }

  private setSegment(type: SegmentType, n: number | null): void {
    const t = { ...this.time() }
    if (type === 'minute') t.minute = n
    else if (type === 'dayPeriod') {
      t.pm = n === null ? null : n === 1
      if (t.hour !== null && t.pm !== null) t.hour = (t.hour % 12) + (t.pm ? 12 : 0)
    } else if (n === null || !this.twelve()) t.hour = n
    else t.hour = (n % 12) + (t.pm ? 12 : 0)
    const before = this.value()
    this.time.set(t)
    const after = this.value()
    if (after === before) return
    this.onChange(after)
    this.valueChange.emit(after)
  }

  private move(from: HTMLElement, step: -1 | 1): void {
    const all = [...(from.parentElement?.querySelectorAll<HTMLElement>('[role="spinbutton"]') ?? [])]
    all[all.indexOf(from) + step]?.focus()
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) this.onTouched()
  }

  writeValue(v: string | null): void { this.time.set(parse(v)) }
  registerOnChange(fn: (v: string | null) => void) { this.onChange = fn }
  registerOnTouched(fn: () => void) { this.onTouched = fn }
  setDisabledState(isDisabled: boolean) { this.formDisabled.set(isDisabled) }
}

export const IV_TIME_FIELD_IMPORTS = [IvTimeField] as const

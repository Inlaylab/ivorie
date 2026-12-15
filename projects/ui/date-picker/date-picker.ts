import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  LOCALE_ID,
  computed,
  forwardRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core'
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvCalendar, IvCalendarMode, IvDateRange } from '@inlaylab/ivorie/calendar'
import { cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IvInputGroup, IvInputGroupAddon, IvInputGroupInput } from '@inlaylab/ivorie/input'
import { IV_POPOVER_IMPORTS, IvPopover, IvPopoverStore } from '@inlaylab/ivorie/popover'

/** A date in single mode, a range in range mode. */
export type IvDatePickerValue = Date | IvDateRange | null

/** A one-click choice next to the calendar. `value` runs on click, so "Today" is always today. */
export interface IvDatePreset {
  label: string
  value: () => Date | IvDateRange
}

type Part = 'day' | 'month' | 'year'

// Latin digits, so typed text and shown text use the same digits in every locale.
// shortcut: locales with native digits (ar, fa) show Latin ones; parse their digits if users ask.
const NUMERIC: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' }
const RANGE_SEP = ' – '
const PLACEHOLDER: Record<string, string> = { day: 'DD', month: 'MM', year: 'YYYY' }

function midnight(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

/**
 * Reads three numbers in the locale's day, month, year order. A 4-digit first number means ISO
 * (2026-03-09). A 2-digit year means 20xx. Returns null for anything else or a day that does not exist.
 */
function parseDate(text: string, order: Part[]): Date | null {
  const nums = text.match(/\d+/g)
  if (nums?.length !== 3) return null
  const parts: Part[] = nums[0].length === 4 ? ['year', 'month', 'day'] : order
  const v = { day: 0, month: 0, year: 0 }
  parts.forEach((p, i) => (v[p] = Number(nums[i])))
  if (nums[parts.indexOf('year')].length <= 2) v.year += 2000
  const d = new Date(v.year, v.month - 1, v.day)
  return d.getFullYear() === v.year && d.getMonth() === v.month - 1 && d.getDate() === v.day ? d : null
}

/**
 * A text input for typed dates and a button that opens a calendar in a popover. Single date or range.
 * Typed text is read in the locale's order on Enter or blur.
 */
@Component({
  selector: 'iv-date-picker',
  imports: [IV_POPOVER_IMPORTS, IvCalendar, IvButton, IvIcon, IvInputGroup, IvInputGroupAddon, IvInputGroupInput],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => IvDatePicker), multi: true }],
  host: {
    'data-slot': 'date-picker',
    '[attr.id]': 'null',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-popover [open]="open()" (openChange)="setOpen($event)">
      <iv-input-group ivPopoverAnchor>
        <input
          ivInputGroupInput
          autocomplete="off"
          [attr.id]="id()"
          [attr.aria-label]="ariaLabel()"
          [attr.aria-labelledby]="ariaLabelledby()"
          [attr.aria-invalid]="invalid() || null"
          [placeholder]="placeholderText()"
          [disabled]="isDisabled()"
          [value]="text()"
          (input)="text.set($any($event.target).value)"
          (change)="commit()"
          (keydown.alt.arrowdown)="$event.preventDefault(); setOpen(true)"
          (blur)="onTouched()"
        />
        <iv-input-group-addon align="inline-end">
          <button
            ivButton
            ivPopoverTrigger
            variant="ghost"
            size="icon-xs"
            [attr.aria-label]="mode() === 'range' ? 'Choose dates' : 'Choose date'"
            [disabled]="isDisabled()"
          >
            <svg ivIcon="calendar" aria-hidden="true"></svg>
          </button>
        </iv-input-group-addon>
      </iv-input-group>
      <iv-popover-content align="start" class="w-auto p-0">
        <iv-popover-title class="sr-only">{{ mode() === 'range' ? 'Choose dates' : 'Choose date' }}</iv-popover-title>
        <div class="flex flex-col sm:flex-row" (focusin)="onPanelFocus($event)">
          @if (presets().length) {
            <div
              role="group"
              aria-label="Presets"
              data-slot="date-picker-presets"
              class="cn-date-picker-presets flex flex-wrap sm:flex-col"
            >
              @for (p of presets(); track p.label) {
                <button ivButton variant="ghost" size="sm" class="justify-start" (click)="pickPreset(p)">{{ p.label }}</button>
              }
            </div>
          }
          <iv-calendar
            [mode]="mode()"
            [selected]="single()"
            [range]="range()"
            [numberOfMonths]="months()"
            [defaultMonth]="viewMonth()"
            [minDate]="minDate()"
            [maxDate]="maxDate()"
            [disabledDate]="disabledDate()"
            [locale]="_locale()"
            (selectedChange)="pick($event)"
            (rangeChange)="pick($event)"
          />
        </div>
      </iv-popover-content>
    </iv-popover>
  `,
})
export class IvDatePicker implements ControlValueAccessor {
  readonly mode = input<IvCalendarMode>('single')
  readonly valueInput = input<IvDatePickerValue>(null, { alias: 'value' })
  readonly presets = input<readonly IvDatePreset[]>([])
  /** Months in the calendar. Default: 2 for a range on screens 768px and wider, else 1. */
  readonly numberOfMonths = input<1 | 2>()
  readonly minDate = input<Date | null>(null)
  readonly maxDate = input<Date | null>(null)
  readonly disabledDate = input<((d: Date) => boolean) | null>(null)
  /** BCP 47 tag for the text format and the calendar. Default: `LOCALE_ID`. */
  readonly locale = input<string>()
  /** Default: the locale's pattern, such as `MM/DD/YYYY`. */
  readonly placeholder = input<string>()
  readonly disabled = input(false)
  readonly id = input<string | null>(null)
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' })
  readonly class = input('')

  readonly valueChange = output<IvDatePickerValue>()

  private readonly doc = inject(DOCUMENT)
  private readonly localeId = inject(LOCALE_ID)
  private readonly store = viewChild.required(IvPopover, { read: IvPopoverStore })

  readonly value = linkedSignal<IvDatePickerValue>(() => this.valueInput())
  protected readonly _locale = computed(() => this.locale() ?? this.localeId)
  private readonly format = computed(() => new Intl.DateTimeFormat(this._locale(), NUMERIC))
  private readonly order = computed(
    () => this.format().formatToParts(new Date(2000, 10, 22)).map((p) => p.type).filter((t) => t in PLACEHOLDER) as Part[]
  )

  /** What the input shows; a new value rewrites it. */
  protected readonly text = linkedSignal(() => this.toText(this.value()))
  protected readonly invalid = signal(false)
  protected readonly open = signal(false)
  private readonly wide = signal(false)
  /** Month the calendar opens on; set on open so picking a day never moves the view. */
  protected readonly viewMonth = signal<Date | null>(null)
  private focusDay = false

  private readonly formDisabled = signal(false)
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled())

  protected readonly single = computed(() => (this.value() instanceof Date ? (this.value() as Date) : null))
  protected readonly range = computed(() => {
    const v = this.value()
    return v && !(v instanceof Date) ? v : null
  })
  protected readonly months = computed(() => this.numberOfMonths() ?? (this.mode() === 'range' && this.wide() ? 2 : 1))

  protected readonly placeholderText = computed(() => {
    const own = this.placeholder()
    if (own !== undefined) return own
    const one = this.format().formatToParts(new Date(2000, 10, 22)).map((p) => PLACEHOLDER[p.type] ?? p.value).join('')
    return this.mode() === 'range' ? one + RANGE_SEP + one : one
  })

  protected readonly classes = computed(() => cn('block', this.class()))

  private onChange: (v: IvDatePickerValue) => void = () => {}
  onTouched = () => {}

  protected setOpen(open: boolean): void {
    if (open) {
      // Measured on user action only, so the server never needs it.
      this.wide.set(this.doc.defaultView?.matchMedia?.('(min-width: 768px)').matches ?? false)
      this.viewMonth.set(this.single() ?? this.range()?.from ?? null)
      this.focusDay = true
    }
    this.open.set(open)
  }

  // The popover focuses its first button; the calendar's day is the better start (react-day-picker initialFocus).
  protected onPanelFocus(event: FocusEvent): void {
    if (!this.focusDay) return
    this.focusDay = false
    const day = (event.currentTarget as HTMLElement).querySelector<HTMLElement>('button[data-day][tabindex="0"]')
    if (day && event.target !== day) day.focus()
  }

  protected pick(v: Date | IvDateRange | null): void {
    this.set(v)
    if (v instanceof Date || v?.to) this.store().close()
  }

  protected pickPreset(p: IvDatePreset): void {
    const v = p.value()
    this.viewMonth.set(v instanceof Date ? v : v.from)
    this.set(v)
    this.store().close()
  }

  /** Reads the typed text. Empty clears; unreadable or not allowed keeps the value and marks the input invalid. */
  protected commit(): void {
    const text = this.text().trim()
    if (!text) return this.set(null)
    let next: IvDatePickerValue
    if (this.mode() === 'single') {
      next = this.read(text)
      if (!next) return this.invalid.set(true)
    } else {
      const [a, b = '', extra] = text.split(/\s+[-–—]\s+|\s*[–—]\s*/)
      const from = this.read(a)
      const to = b.trim() ? this.read(b) : null
      if (extra !== undefined || !from || (b.trim() && !to)) return this.invalid.set(true)
      next = to && to < from ? { from: to, to: from } : { from, to }
    }
    this.set(next)
    this.text.set(this.toText(next))
  }

  private read(text: string): Date | null {
    const d = parseDate(text, this.order())
    return d && !this.blocked(d) ? d : null
  }

  private blocked(d: Date): boolean {
    const min = this.minDate()
    const max = this.maxDate()
    return (!!min && d < midnight(min)) || (!!max && d > midnight(max)) || !!this.disabledDate()?.(d)
  }

  private set(v: IvDatePickerValue): void {
    this.invalid.set(false)
    this.value.set(v)
    this.onChange(v)
    this.valueChange.emit(v)
  }

  private toText(v: IvDatePickerValue): string {
    const f = (d: Date | null) => (d ? this.format().format(d) : '')
    if (!v) return ''
    if (v instanceof Date) return f(v)
    return v.from || v.to ? f(v.from) + RANGE_SEP + f(v.to) : ''
  }

  writeValue(v: IvDatePickerValue): void {
    this.invalid.set(false)
    this.value.set(v ?? null)
  }
  registerOnChange(fn: (v: IvDatePickerValue) => void) { this.onChange = fn }
  registerOnTouched(fn: () => void) { this.onTouched = fn }
  setDisabledState(isDisabled: boolean) { this.formDisabled.set(isDisabled) }
}

export const IV_DATE_PICKER_IMPORTS = [IvDatePicker] as const

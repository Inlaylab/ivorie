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
  numberAttribute,
  output,
  signal,
} from '@angular/core'
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms'
import { buttonVariants } from '@inlaylab/ivorie/button'
import { cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IvInputGroup, IvInputGroupAddon, IvInputGroupInput } from '@inlaylab/ivorie/input'

const optionalNumber = (v: unknown): number | null => (v == null || v === '' ? null : numberAttribute(v))
const decimals = (n: number) => (String(n).split('.')[1] ?? '').length
// Same classes as iv-input-group-button size icon-xs, on a plain button so it can leave the tab order.
const STEPPER = cn(
  buttonVariants({ variant: 'ghost' }),
  'cn-input-group-button cn-input-group-button-size-icon-xs flex items-center shadow-none',
)

/**
 * A number input with steppers (WAI-ARIA spinbutton). The text shows the value through
 * `Intl.NumberFormat`; typed text is parsed back and clamped on blur or Enter.
 */
@Component({
  selector: 'iv-number-field',
  imports: [IvIcon, IvInputGroup, IvInputGroupAddon, IvInputGroupInput],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => IvNumberField), multi: true }],
  host: {
    'data-slot': 'number-field',
    '[attr.id]': 'null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.aria-label]': 'null',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-input-group>
      <iv-input-group-addon>
        <button
          type="button"
          tabindex="-1"
          aria-label="Decrease"
          data-slot="number-field-decrement"
          [class]="stepper"
          [disabled]="isDisabled() || atMin()"
          (pointerdown)="$event.preventDefault()"
          (click)="stepBy(-1)"
        >
          <svg ivIcon="minus" aria-hidden="true"></svg>
        </button>
      </iv-input-group-addon>
      <input
        ivInputGroupInput
        class="cn-number-field-input"
        role="spinbutton"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        autocorrect="off"
        spellcheck="false"
        [attr.id]="id()"
        [attr.placeholder]="placeholder()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-labelledby]="ariaLabelledby()"
        [attr.aria-valuenow]="value()"
        [attr.aria-valuetext]="value() === null ? null : format(value())"
        [attr.aria-valuemin]="min()"
        [attr.aria-valuemax]="max()"
        [disabled]="isDisabled()"
        [value]="text()"
        (input)="text.set($any($event.target).value)"
        (keydown)="onKeydown($event)"
        (wheel)="onWheel($event)"
        (blur)="commit(); onTouched()"
      />
      <iv-input-group-addon align="inline-end">
        <button
          type="button"
          tabindex="-1"
          aria-label="Increase"
          data-slot="number-field-increment"
          [class]="stepper"
          [disabled]="isDisabled() || atMax()"
          (pointerdown)="$event.preventDefault()"
          (click)="stepBy(1)"
        >
          <svg ivIcon="plus" aria-hidden="true"></svg>
        </button>
      </iv-input-group-addon>
    </iv-input-group>
  `,
})
export class IvNumberField implements ControlValueAccessor {
  private readonly document = inject(DOCUMENT)
  private readonly appLocale = inject(LOCALE_ID)

  readonly valueInput = input<number | null, unknown>(null, { alias: 'value', transform: optionalNumber })
  readonly min = input<number | null, unknown>(null, { transform: optionalNumber })
  readonly max = input<number | null, unknown>(null, { transform: optionalNumber })
  readonly step = input(1, { transform: numberAttribute })
  /** PageUp/PageDown step. Defaults to ten steps. */
  readonly largeStep = input<number | null, unknown>(null, { transform: optionalNumber })
  /** BCP 47 locale for formatting and parsing. Defaults to the app's `LOCALE_ID`. */
  readonly locale = input<string | null>(null)
  /** `Intl.NumberFormat` options, e.g. `{ style: 'currency', currency: 'EUR' }` or `{ style: 'percent' }`. */
  readonly formatOptions = input<Intl.NumberFormatOptions>({})
  /** Mouse wheel steps the value while the input has focus. Off by default: scrolling the page must not change data. */
  readonly wheel = input(false)
  readonly disabled = input(false)
  readonly placeholder = input<string | null>(null)
  readonly id = input<string | null>(null)
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' })
  readonly class = input('')

  readonly valueChange = output<number | null>()

  readonly value = linkedSignal(() => this.valueInput())
  /** The input's text: the formatted value, or what the user is typing. */
  readonly text = linkedSignal(() => this.format(this.value()))
  private readonly formDisabled = signal(false)
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled())

  private readonly formatter = computed(
    () => new Intl.NumberFormat(this.locale() ?? this.appLocale, this.formatOptions()),
  )
  private readonly decimal = computed(
    () =>
      new Intl.NumberFormat(this.locale() ?? this.appLocale).formatToParts(1.1).find((p) => p.type === 'decimal')
        ?.value ?? '.',
  )
  protected readonly atMin = computed(() => this.min() !== null && this.value() !== null && this.value()! <= this.min()!)
  protected readonly atMax = computed(() => this.max() !== null && this.value() !== null && this.value()! >= this.max()!)

  protected readonly stepper = STEPPER
  protected readonly classes = computed(() => cn('block w-full', this.class()))

  private onChange = (_: number | null) => {}
  onTouched = () => {}

  format(value: number | null): string {
    return value === null ? '' : this.formatter().format(value)
  }

  /** Reads typed text back to a number: drops currency, group and percent signs. NaN when there is no digit. */
  parse(text: string): number {
    // shortcut: Latin digits only, add a digit map when a locale with native digits needs it.
    const decimal = this.decimal()
    const digits = [...text].filter((c) => (c >= '0' && c <= '9') || c === decimal).join('').replace(decimal, '.')
    if (!/\d/.test(digits)) return NaN
    const sign = /[-−]/.test(text) ? -1 : 1
    const n = sign * Number(digits)
    return this.formatOptions().style === 'percent' ? n / 100 : n
  }

  /** Parses the typed text, clamps it and sets the value. Text that is not a number reverts. */
  commit() {
    const text = this.text().trim()
    let next = text === '' ? null : this.parse(text)
    if (Number.isNaN(next)) next = this.value()
    this.setValue(next === null ? null : this.clamp(next))
  }

  /** One step up (1) or down (-1), snapped to the step grid. */
  stepBy(direction: 1 | -1, size = this.step()) {
    if (this.isDisabled()) return
    this.commit()
    const current = this.value()
    if (current === null) return this.setValue(this.clamp(this.min() ?? 0))
    const base = this.min() ?? 0
    const steps = (current - base) / size
    // The epsilon keeps a value already on the grid from snapping to itself.
    const index = direction > 0 ? Math.floor(steps + 1e-9) + 1 : Math.ceil(steps - 1e-9) - 1
    const next = Number((base + index * size).toFixed(Math.max(decimals(size), decimals(base))))
    this.setValue(this.clamp(next))
  }

  protected onKeydown(event: KeyboardEvent) {
    const large = this.largeStep() ?? this.step() * 10
    const key = event.key
    if (key === 'Enter') return this.commit()
    if (key === 'ArrowUp' || key === 'ArrowDown') this.stepBy(key === 'ArrowUp' ? 1 : -1)
    else if (key === 'PageUp' || key === 'PageDown') this.stepBy(key === 'PageUp' ? 1 : -1, large)
    else if (key === 'Home' && this.min() !== null) this.setValue(this.min())
    else if (key === 'End' && this.max() !== null) this.setValue(this.max())
    else return
    event.preventDefault()
  }

  protected onWheel(event: WheelEvent) {
    if (!this.wheel() || event.deltaY === 0 || event.target !== this.document.activeElement) return
    event.preventDefault()
    this.stepBy(event.deltaY < 0 ? 1 : -1)
  }

  private clamp(value: number): number {
    const min = this.min()
    const max = this.max()
    return Math.min(max ?? Infinity, Math.max(min ?? -Infinity, value))
  }

  private setValue(value: number | null) {
    this.text.set(this.format(value))
    if (value === this.value()) return
    this.value.set(value)
    this.onChange(value)
    this.valueChange.emit(value)
  }

  writeValue(value: number | null) { this.value.set(value ?? null) }
  registerOnChange(fn: (_: number | null) => void) { this.onChange = fn }
  registerOnTouched(fn: () => void) { this.onTouched = fn }
  setDisabledState(isDisabled: boolean) { this.formDisabled.set(isDisabled) }
}

export const IV_NUMBER_FIELD_IMPORTS = [IvNumberField] as const

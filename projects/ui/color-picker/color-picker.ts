import { DOCUMENT } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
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
import { cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IvInput } from '@inlaylab/ivorie/input'
import { IV_POPOVER_IMPORTS } from '@inlaylab/ivorie/popover'
import { IvSlider } from '@inlaylab/ivorie/slider'
import { IvColorFormat, IvHsv, formatColor, hsvToRgb, parseColor, rgbToHsv, rgbaToHex } from './color'

interface Hsva extends IvHsv {
  a: number
}

/** The browser's EyeDropper API (Chromium only), typed as far as we use it. */
interface EyeDropperApi {
  open(): Promise<{ sRGBHex: string }>
}

const HUE_TRACK = 'linear-gradient(to right, #f00, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00)'
/** Drawn under see-through colors, from theme tokens. */
const CHECKER = 'repeating-conic-gradient(var(--muted) 0 25%, var(--background) 0 50%) 0 0 / 8px 8px'
/** Tracks show a gradient instead of the theme's fill. */
const TRACK =
  '[&_[data-slot=slider-track]]:[background:var(--iv-color-track)] [&_[data-slot=slider-range]]:hidden'

const pct = (n: number) => Math.round(n * 100)
const clamp = (n: number) => Math.min(1, Math.max(0, n))

/** Hue survives grays and black, and saturation survives black: neither can be read back from them. */
function toHsva(text: string, prev: Hsva | undefined): Hsva | undefined {
  const rgba = parseColor(text)
  if (!rgba) return prev
  const hsv = rgbToHsv(rgba)
  if (prev && (hsv.s === 0 || hsv.v === 0)) hsv.h = prev.h
  if (prev && hsv.v === 0) hsv.s = prev.s
  return { ...hsv, a: rgba.a }
}

/**
 * Picks a color: a saturation and brightness area, hue and alpha sliders, hex and OKLCH fields,
 * optional swatches and the browser's eye dropper. The value is a CSS color string in `format`.
 */
@Component({
  selector: 'iv-color-picker',
  imports: [IvSlider, IvInput, IvButton, IvIcon],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => IvColorPicker), multi: true }],
  host: {
    'role': 'group',
    'data-slot': 'color-picker',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[class]': 'classes()',
    '(focusout)': 'onTouched()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #area
      data-slot="color-picker-area"
      class="cn-color-picker-area relative h-36 touch-none select-none"
      [style.background]="areaBackground()"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp($event)"
      (pointercancel)="onPointerUp($event)"
    >
      <span
        #thumb
        role="slider"
        aria-label="Saturation and brightness"
        aria-roledescription="2D slider"
        aria-valuemin="0"
        aria-valuemax="100"
        data-slot="color-picker-thumb"
        class="cn-color-picker-thumb absolute -translate-x-1/2 -translate-y-1/2"
        [attr.tabindex]="isDisabled() ? null : 0"
        [attr.aria-valuenow]="saturation()"
        [attr.aria-valuetext]="'Saturation ' + saturation() + '%, brightness ' + brightness() + '%'"
        [attr.aria-disabled]="isDisabled() || null"
        [style.left.%]="saturation()"
        [style.top.%]="100 - brightness()"
        [style.background]="opaque()"
        (keydown)="onAreaKeydown($event)"
      ></span>
    </div>
    <div class="flex items-center gap-2">
      @if (canPick()) {
        <button
          ivButton
          type="button"
          variant="outline"
          size="icon-sm"
          data-slot="color-picker-eye-dropper"
          aria-label="Pick a color from the screen"
          [disabled]="isDisabled()"
          (click)="pick()"
        >
          <svg ivIcon="pipette" aria-hidden="true"></svg>
        </button>
      }
      <div class="flex flex-1 flex-col gap-3">
        <iv-slider
          aria-label="Hue"
          max="360"
          [class]="'cn-color-picker-hue ' + track"
          [style.--iv-color-track]="hueTrack"
          [value]="[hue()]"
          [disabled]="isDisabled()"
          (valueChange)="update({ h: $event[0] })"
        />
        <iv-slider
          aria-label="Alpha"
          [class]="'cn-color-picker-alpha ' + track"
          [style.--iv-color-track]="alphaTrack()"
          [value]="[alpha()]"
          [disabled]="isDisabled()"
          (valueChange)="update({ a: $event[0] / 100 })"
        />
      </div>
    </div>
    <div class="grid grid-cols-[6rem_1fr] gap-2">
      <label class="cn-color-picker-field flex flex-col">
        <span class="cn-color-picker-label">Hex</span>
        <input
          ivInput
          data-slot="color-picker-hex"
          class="font-mono"
          spellcheck="false"
          autocomplete="off"
          [value]="hex()"
          [disabled]="isDisabled()"
          (change)="commit($any($event.target), hex())"
        />
      </label>
      <label class="cn-color-picker-field flex flex-col">
        <span class="cn-color-picker-label">OKLCH</span>
        <input
          ivInput
          data-slot="color-picker-oklch"
          class="font-mono"
          spellcheck="false"
          autocomplete="off"
          [value]="oklch()"
          [disabled]="isDisabled()"
          (change)="commit($any($event.target), oklch())"
        />
      </label>
    </div>
    @if (swatches().length) {
      <div role="group" aria-label="Swatches" data-slot="color-picker-swatches" class="cn-color-picker-swatches flex flex-wrap">
        @for (swatch of swatches(); track swatch) {
          <button
            type="button"
            data-slot="color-picker-swatch"
            class="cn-color-picker-swatch"
            [attr.aria-label]="swatch"
            [attr.aria-pressed]="isPicked(swatch)"
            [disabled]="isDisabled()"
            [style.background]="chip(swatch)"
            (click)="set(swatch)"
          ></button>
        }
      </div>
    }
  `,
})
export class IvColorPicker implements ControlValueAccessor {
  readonly valueInput = input<string | null>(null, { alias: 'value' })
  /** Format of the value it writes. It reads hex and OKLCH either way. */
  readonly format = input<IvColorFormat>('hex')
  /** Preset colors, shown as buttons. */
  readonly swatches = input<readonly string[]>([])
  readonly disabled = input(false)
  readonly class = input('')

  readonly valueChange = output<string>()

  readonly value = linkedSignal(() => this.valueInput() ?? '')
  private readonly formDisabled = signal(false)
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled())

  /** Last string this picker wrote; reading it back would round away hue and precision. */
  private written: string | null = null
  private readonly hsva = linkedSignal<string, Hsva>({
    source: this.value,
    computation: (text, prev) =>
      (prev && text === this.written ? prev.value : toHsva(text, prev?.value)) ?? { h: 0, s: 0, v: 0, a: 1 },
  })

  private readonly area = viewChild.required<ElementRef<HTMLElement>>('area')
  private readonly thumb = viewChild.required<ElementRef<HTMLElement>>('thumb')
  private readonly window = inject(DOCUMENT).defaultView as (Window & { EyeDropper?: new () => EyeDropperApi }) | null
  /** Set after render: the server and most browsers have no EyeDropper. */
  protected readonly canPick = signal(false)
  private dragging = false

  protected readonly track = TRACK
  protected readonly hueTrack = HUE_TRACK
  private readonly rgba = computed(() => ({ ...hsvToRgb(this.hsva()), a: this.hsva().a }))
  protected readonly hex = computed(() => formatColor(this.rgba(), 'hex'))
  protected readonly oklch = computed(() => formatColor(this.rgba(), 'oklch'))
  protected readonly saturation = computed(() => pct(this.hsva().s))
  protected readonly brightness = computed(() => pct(this.hsva().v))
  protected readonly hue = computed(() => Math.round(this.hsva().h))
  protected readonly alpha = computed(() => pct(this.hsva().a))
  protected readonly opaque = computed(() => rgbaToHex({ ...this.rgba(), a: 1 }))
  protected readonly areaBackground = computed(
    () => `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${this.hsva().h} 100% 50%))`
  )
  protected readonly alphaTrack = computed(() => `linear-gradient(to right, transparent, ${this.opaque()}), ${CHECKER}`)
  protected readonly classes = computed(() =>
    cn('cn-color-picker flex w-64 flex-col data-disabled:opacity-50', this.class())
  )

  private onChange = (_: string) => {}
  onTouched = () => {}

  constructor() {
    afterNextRender(() => this.canPick.set(!!this.window && 'EyeDropper' in this.window))
  }

  /** Moves the color and writes the value when its text changed. */
  update(patch: Partial<Hsva>) {
    const next = { ...this.hsva(), ...patch }
    const text = formatColor({ ...hsvToRgb(next), a: next.a }, this.format())
    const changed = text !== this.value()
    this.written = text
    this.value.set(text)
    this.hsva.set(next)
    if (!changed) return
    this.onChange(text)
    this.valueChange.emit(text)
  }

  /** Applies a color string; returns false when it does not parse. */
  protected set(text: string): boolean {
    if (!parseColor(text)) return false
    this.update(toHsva(text, this.hsva())!)
    return true
  }

  /** Commits a typed color, or puts back the current one when the text is not a color. */
  protected commit(field: HTMLInputElement, current: string) {
    if (!this.set(field.value)) field.value = current
    // The same color typed another way ("#F00") leaves the binding unchanged: show the normal form.
    else field.value = field.dataset['slot'] === 'color-picker-hex' ? this.hex() : this.oklch()
  }

  protected isPicked(swatch: string): boolean {
    const rgba = parseColor(swatch)
    return !!rgba && rgbaToHex(rgba) === this.hex()
  }

  protected chip(color: string): string {
    return `linear-gradient(${color}, ${color}), ${CHECKER}`
  }

  protected onAreaKeydown(event: KeyboardEvent) {
    if (this.isDisabled()) return
    const step = event.shiftKey ? 10 : 1
    const s = this.saturation()
    const v = this.brightness()
    const next = ({
      ArrowRight: [s + step, v],
      ArrowLeft: [s - step, v],
      ArrowUp: [s, v + step],
      ArrowDown: [s, v - step],
      PageUp: [s, v + 10],
      PageDown: [s, v - 10],
      Home: [0, v],
      End: [100, v],
    } as Record<string, [number, number]>)[event.key]
    if (!next) return
    event.preventDefault()
    this.update({ s: clamp(next[0] / 100), v: clamp(next[1] / 100) })
  }

  protected onPointerDown(event: PointerEvent) {
    if (this.isDisabled() || event.button !== 0) return
    this.dragging = true
    this.area().nativeElement.setPointerCapture?.(event.pointerId)
    event.preventDefault()
    this.thumb().nativeElement.focus()
    this.moveTo(event)
  }

  protected onPointerMove(event: PointerEvent) {
    if (this.dragging) this.moveTo(event)
  }

  protected onPointerUp(event: PointerEvent) {
    if (!this.dragging) return
    this.dragging = false
    this.area().nativeElement.releasePointerCapture?.(event.pointerId)
  }

  private moveTo(event: PointerEvent) {
    const rect = this.area().nativeElement.getBoundingClientRect()
    this.update({
      s: clamp((event.clientX - rect.left) / (rect.width || 1)),
      v: clamp(1 - (event.clientY - rect.top) / (rect.height || 1)),
    })
  }

  protected pick() {
    const EyeDropper = this.window?.EyeDropper
    if (!EyeDropper) return
    // Rejects when the user presses Escape: keep the color.
    new EyeDropper().open().then(
      ({ sRGBHex }) => this.set(sRGBHex),
      () => {}
    )
  }

  writeValue(value: string | null) { this.value.set(value ?? '') }
  registerOnChange(fn: (_: string) => void) { this.onChange = fn }
  registerOnTouched(fn: () => void) { this.onTouched = fn }
  setDisabledState(isDisabled: boolean) { this.formDisabled.set(isDisabled) }
}

/**
 * A button with a swatch and the color's text that opens an `iv-color-picker` in a popover.
 * A form control on its own: bind `[(value)]`, `ngModel`, `formControl` or `formField` here.
 */
@Component({
  selector: 'iv-color-picker-trigger',
  imports: [IV_POPOVER_IMPORTS, IvButton, IvColorPicker],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => IvColorPickerTrigger), multi: true }],
  host: { 'class': 'inline-block', '[attr.aria-label]': 'null', '(focusout)': 'onTouched()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-popover>
      <button
        ivButton
        ivPopoverTrigger
        type="button"
        variant="outline"
        data-slot="color-picker-trigger"
        [class]="classes()"
        [attr.aria-label]="ariaLabel() ? ariaLabel() + ', ' + value() : null"
        [disabled]="isDisabled()"
      >
        <span class="cn-color-picker-chip size-4 shrink-0" aria-hidden="true" [style.background]="chip()"></span>
        <span class="font-mono">{{ value() }}</span>
      </button>
      <iv-popover-content class="w-auto">
        <iv-color-picker
          [attr.aria-label]="ariaLabel()"
          [value]="value()"
          [format]="format()"
          [swatches]="swatches()"
          (valueChange)="onPicked($event)"
        />
      </iv-popover-content>
    </iv-popover>
  `,
})
export class IvColorPickerTrigger implements ControlValueAccessor {
  readonly valueInput = input<string | null>(null, { alias: 'value' })
  readonly format = input<IvColorFormat>('hex')
  readonly swatches = input<readonly string[]>([])
  readonly disabled = input(false)
  /** Names the button, followed by the color. */
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' })
  readonly class = input('')

  readonly valueChange = output<string>()

  readonly value = linkedSignal(() => this.valueInput() ?? '')
  private readonly formDisabled = signal(false)
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled())

  protected readonly chip = computed(() => `linear-gradient(${this.value()}, ${this.value()}), ${CHECKER}`)
  protected readonly classes = computed(() => cn('cn-color-picker-trigger', this.class()))

  private onChange = (_: string) => {}
  onTouched = () => {}

  protected onPicked(text: string) {
    this.value.set(text)
    this.onChange(text)
    this.valueChange.emit(text)
  }

  writeValue(value: string | null) { this.value.set(value ?? '') }
  registerOnChange(fn: (_: string) => void) { this.onChange = fn }
  registerOnTouched(fn: () => void) { this.onTouched = fn }
  setDisabledState(isDisabled: boolean) { this.formDisabled.set(isDisabled) }
}

export const IV_COLOR_PICKER_IMPORTS = [IvColorPicker, IvColorPickerTrigger] as const

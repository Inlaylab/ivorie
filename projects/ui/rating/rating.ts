import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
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
import { cn } from '@inlaylab/ivorie/core'
import { IconData, IconName, IconNode, IvIcon } from '@inlaylab/ivorie/icon'

/**
 * A star rating. WAI-ARIA has no rating pattern; this uses the slider pattern, not a radio group:
 * one tab stop, one value, and half steps fit as 0.5 increments without doubling the radios.
 * 0 means no rating.
 */
@Component({
  selector: 'iv-rating',
  imports: [IvIcon],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => IvRating), multi: true }],
  host: {
    'role': 'slider',
    'data-slot': 'rating',
    '[attr.tabindex]': 'isDisabled() ? null : 0',
    '[attr.aria-valuemin]': '0',
    '[attr.aria-valuemax]': 'max()',
    '[attr.aria-valuenow]': 'value()',
    '[attr.aria-readonly]': 'readonly() || null',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '[attr.data-readonly]': 'readonly() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[class]': 'classes()',
    '(keydown)': 'onKeydown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerleave)': 'hover.set(null)',
    '(click)': 'onClick($event)',
    '(blur)': 'onTouched()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (i of items(); track i) {
      <span data-slot="rating-item" class="cn-rating-item relative inline-flex shrink-0" [attr.data-index]="i" [attr.data-state]="state(i)">
        <svg class="cn-rating-icon size-full" aria-hidden="true" [ivIcon]="icon()"></svg>
        <span class="absolute inset-y-0 start-0 overflow-hidden" [style.width.%]="fill(i) * 100">
          <svg class="cn-rating-icon-fill aspect-square h-full max-w-none" aria-hidden="true" [ivIcon]="icon()"></svg>
        </span>
      </span>
    }
  `,
})
export class IvRating implements ControlValueAccessor {
  private readonly document = inject(DOCUMENT)

  readonly valueInput = input(0, { alias: 'value', transform: numberAttribute })
  /** Number of items. */
  readonly max = input(5, { transform: numberAttribute })
  /** Allows half values: keys step by 0.5 and the first half of an item picks a half. */
  readonly allowHalf = input(false)
  /** Shows the value; keys, clicks and hover change nothing. */
  readonly readonly = input(false)
  readonly disabled = input(false)
  /** Any icon: a name, IconData or a Lucide IconNode. The filled part draws over the same icon. */
  readonly icon = input<IconName | IconData | IconNode>('star')
  readonly class = input('')

  readonly valueChange = output<number>()

  readonly value = linkedSignal(() => this.valueInput())
  /** Value under the pointer, shown instead of the value while hovering. */
  protected readonly hover = signal<number | null>(null)
  private readonly formDisabled = signal(false)
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled())
  private readonly interactive = computed(() => !this.isDisabled() && !this.readonly())
  protected readonly items = computed(() => Array.from({ length: this.max() }, (_, i) => i))
  private readonly shown = computed(() => this.hover() ?? this.value())

  protected readonly classes = computed(() => cn('cn-rating inline-flex w-fit items-center', this.class()))

  private onChange = (_: number) => {}
  onTouched = () => {}

  protected fill(i: number): number {
    return Math.min(1, Math.max(0, this.shown() - i))
  }

  protected state(i: number): 'full' | 'half' | 'empty' {
    const f = this.fill(i)
    return f >= 1 ? 'full' : f > 0 ? 'half' : 'empty'
  }

  protected onKeydown(event: KeyboardEvent) {
    if (!this.interactive()) return
    const step = this.allowHalf() ? 0.5 : 1
    const v = this.value()
    // Up/right raise and down/left lower, like the slider.
    const next = ({
      ArrowRight: v + step,
      ArrowUp: v + step,
      ArrowLeft: v - step,
      ArrowDown: v - step,
      Home: 0,
      End: this.max(),
    } as Record<string, number>)[event.key]
    if (next === undefined) return
    event.preventDefault()
    this.setValue(Math.min(this.max(), Math.max(0, next)))
  }

  protected onPointerMove(event: MouseEvent) {
    if (this.interactive()) this.hover.set(this.valueAt(event))
  }

  protected onClick(event: MouseEvent) {
    const v = this.valueAt(event)
    if (this.interactive() && v !== null) this.setValue(v)
  }

  /** The value an item under the pointer stands for; with halves, its first half (in reading direction) is i + 0.5. */
  private valueAt(event: MouseEvent): number | null {
    const item = (event.target as Element).closest<HTMLElement>('[data-slot="rating-item"]')
    if (!item) return this.hover()
    const i = Number(item.dataset['index'])
    if (!this.allowHalf()) return i + 1
    const rect = item.getBoundingClientRect()
    const rtl = this.document.defaultView?.getComputedStyle(item).direction === 'rtl'
    const ratio = (event.clientX - rect.left) / (rect.width || 1)
    return (rtl ? ratio > 0.5 : ratio < 0.5) ? i + 0.5 : i + 1
  }

  private setValue(value: number) {
    if (value === this.value()) return
    this.value.set(value)
    this.onChange(value)
    this.valueChange.emit(value)
  }

  writeValue(value: number | null) { this.value.set(value ?? 0) }
  registerOnChange(fn: (_: number) => void) { this.onChange = fn }
  registerOnTouched(fn: () => void) { this.onTouched = fn }
  setDisabledState(isDisabled: boolean) { this.formDisabled.set(isDisabled) }
}

export const IV_RATING_IMPORTS = [IvRating] as const

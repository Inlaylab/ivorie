import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core'
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms'
import { LiveAnnouncer } from '@angular/cdk/a11y'
import { badgeVariants } from '@inlaylab/ivorie/badge'
import { cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'

/** Optional number: a static `max="5"` becomes 5; unset stays undefined. */
const optionalNumber = (v: unknown): number | undefined => (v == null || v === '' ? undefined : Number(v))

/** Commas and new lines separate tags in typed and pasted text. */
const SEPARATORS = /[,\r\n]+/

/**
 * A text input that turns entries into removable chips. The value is a `string[]`.
 * The input is the one tab stop; arrow keys walk the chips, so a long list does not trap Tab.
 */
@Component({
  selector: 'iv-tags-input',
  imports: [IvIcon],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => IvTagsInput), multi: true }],
  host: {
    'data-slot': 'tags-input',
    '[attr.id]': 'null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[class]': 'classes()',
    '(click)': 'onHostClick($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (tag of value(); track tag; let i = $index) {
      <span
        #chip
        data-slot="tags-input-item"
        [attr.tabindex]="isDisabled() ? null : -1"
        [class]="itemClasses"
        (keydown)="onChipKeydown($event, i)"
      >
        {{ tag }}
        <button
          type="button"
          data-slot="tags-input-remove"
          tabindex="-1"
          class="cn-tags-input-remove flex items-center justify-center"
          [attr.aria-label]="'Remove ' + tag"
          [disabled]="isDisabled()"
          (click)="removeAt(i)"
        >
          <svg ivIcon="x" class="size-3" aria-hidden="true"></svg>
        </button>
      </span>
    }
    <input
      #field
      data-slot="tags-input-input"
      class="cn-tags-input-input min-w-16 flex-1 bg-transparent outline-none disabled:cursor-not-allowed"
      autocomplete="off"
      [attr.id]="id()"
      [attr.placeholder]="placeholder()"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-invalid]="invalid() || null"
      [disabled]="isDisabled()"
      (input)="onInput()"
      (paste)="onPaste($event)"
      (keydown)="onInputKeydown($event)"
      (blur)="onTouched()"
    />
  `,
})
export class IvTagsInput implements ControlValueAccessor {
  readonly valueInput = input<string[]>([], { alias: 'value' })
  /** Most tags allowed. */
  readonly max = input<number | undefined, unknown>(undefined, { transform: optionalNumber })
  /** Returns false to reject a tag. Gets the tag and the current tags. */
  readonly validate = input<((tag: string, tags: readonly string[]) => boolean) | null>(null)
  readonly disabled = input(false)
  readonly placeholder = input<string | null>(null)
  readonly id = input<string | null>(null)
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' })
  readonly class = input('')

  readonly valueChange = output<string[]>()

  readonly value = linkedSignal(() => this.valueInput() ?? [])
  /** True while the text in the input was rejected. */
  protected readonly invalid = signal(false)
  private readonly formDisabled = signal(false)
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled())

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field')
  private readonly chips = viewChildren<ElementRef<HTMLElement>>('chip')
  private readonly announcer = inject(LiveAnnouncer)
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef)

  protected readonly itemClasses = cn(badgeVariants({ variant: 'secondary' }), 'cn-tags-input-item gap-1 outline-none')
  protected readonly classes = computed(() =>
    cn('cn-tags-input flex w-full min-w-0 cursor-text flex-wrap items-center gap-1', this.class()),
  )

  private onChange = (_: string[]) => {}
  onTouched = () => {}

  protected onHostClick(event: MouseEvent) {
    if (event.target === this.host.nativeElement) this.field().nativeElement.focus()
  }

  protected onInput() {
    const el = this.field().nativeElement
    this.invalid.set(false)
    // A typed comma ends a tag. Mobile keyboards send no key event, so watch the text.
    if (SEPARATORS.test(el.value)) this.addAll(el.value)
  }

  protected onPaste(event: ClipboardEvent) {
    const text = event.clipboardData?.getData('text/plain') ?? ''
    if (!SEPARATORS.test(text)) return
    // A single-line input turns new lines into spaces, so split the paste here.
    event.preventDefault()
    const el = this.field().nativeElement
    const at = el.selectionStart ?? el.value.length
    this.addAll(el.value.slice(0, at) + text + el.value.slice(el.selectionEnd ?? at))
  }

  protected onInputKeydown(event: KeyboardEvent) {
    if (event.isComposing) return
    const el = this.field().nativeElement
    const tags = this.value()
    if (event.key === 'Enter' && el.value.trim()) {
      event.preventDefault()
      this.addAll(el.value)
    } else if (event.key === 'Backspace' && el.value === '' && tags.length) {
      event.preventDefault()
      const last = tags[tags.length - 1]
      this.commit(tags.slice(0, -1))
      el.value = last
      this.announcer.announce(`Editing ${last}`, 'polite')
    } else if (event.key === 'ArrowLeft' && el.selectionStart === 0 && el.selectionEnd === 0 && tags.length) {
      event.preventDefault()
      this.chips().at(-1)?.nativeElement.focus()
    }
  }

  protected onChipKeydown(event: KeyboardEvent, i: number) {
    const chips = this.chips()
    const field = this.field().nativeElement
    if (event.key === 'ArrowLeft') {
      chips[i - 1]?.nativeElement.focus()
    } else if (event.key === 'ArrowRight') {
      ;(chips[i + 1]?.nativeElement ?? field).focus()
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      // Move focus first: the neighbor keeps its element when this chip goes.
      const back = event.key === 'Backspace' && i > 0
      ;((back ? chips[i - 1] : chips[i + 1])?.nativeElement ?? field).focus()
      this.removeAt(i)
    } else return
    event.preventDefault()
  }

  /** Removes the tag at `index`. */
  removeAt(index: number) {
    const tag = this.value()[index]
    if (tag === undefined || this.isDisabled()) return
    this.commit(this.value().filter((_, i) => i !== index))
    this.announcer.announce(`Removed ${tag}`, 'polite')
  }

  /** Adds every tag in `text`. Rejected ones stay in the input, marked invalid. */
  private addAll(text: string) {
    const next = [...this.value()]
    const added: string[] = []
    const rejected: string[] = []
    for (const tag of text.split(SEPARATORS).map((t) => t.trim()).filter(Boolean)) {
      if (this.accepts(tag, next)) {
        next.push(tag)
        added.push(tag)
      } else if (!added.includes(tag)) {
        rejected.push(tag)
      }
    }
    this.field().nativeElement.value = rejected.join(', ')
    this.invalid.set(rejected.length > 0)
    if (!added.length) return
    this.commit(next)
    this.announcer.announce(`Added ${added.join(', ')}`, 'polite')
  }

  private accepts(tag: string, tags: readonly string[]) {
    const max = this.max()
    if (tags.includes(tag) || (max !== undefined && tags.length >= max)) return false
    return this.validate()?.(tag, tags) ?? true
  }

  private commit(next: string[]) {
    this.value.set(next)
    this.onChange(next)
    this.valueChange.emit(next)
  }

  writeValue(value: string[] | null) { this.value.set(value ?? []) }
  registerOnChange(fn: (_: string[]) => void) { this.onChange = fn }
  registerOnTouched(fn: () => void) { this.onTouched = fn }
  setDisabledState(isDisabled: boolean) { this.formDisabled.set(isDisabled) }
}

export const IV_TAGS_INPUT_IMPORTS = [IvTagsInput] as const

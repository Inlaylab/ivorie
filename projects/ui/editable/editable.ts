import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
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
import { cn } from '@inlaylab/ivorie/core'
import { IvInput } from '@inlaylab/ivorie/input'

/** What opens the input: a click (and Enter or Space on the preview), or focus. */
export type IvEditableActivation = 'click' | 'focus'

/**
 * Text that edits in place. The preview is a button that shows the value; it swaps for an input.
 * Enter or blur saves, Escape cancels. After a key closes the input, focus returns to the preview.
 */
@Component({
  selector: 'iv-editable',
  imports: [IvInput],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => IvEditable), multi: true }],
  host: {
    'data-slot': 'editable',
    '[attr.data-editing]': 'editing() ? "" : null',
    '[attr.aria-label]': 'null',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (editing()) {
      <input
        #field
        ivInput
        data-slot="editable-input"
        [attr.aria-label]="ariaLabel()"
        [attr.placeholder]="placeholder() || null"
        [value]="draft()"
        (input)="draft.set($any($event.target).value)"
        (keydown)="onKeydown($event)"
        (blur)="submit(false); onTouched()"
      />
    } @else {
      <button
        #preview
        type="button"
        data-slot="editable-preview"
        class="cn-editable-preview flex w-full min-w-0 items-center text-start"
        [attr.data-placeholder]="value() ? null : ''"
        [attr.aria-label]="previewLabel()"
        [disabled]="isDisabled()"
        (click)="edit()"
        (focus)="onPreviewFocus()"
      >
        <span class="truncate">{{ value() || placeholder() }}</span>
      </button>
    }
  `,
})
export class IvEditable implements ControlValueAccessor {
  private readonly injector = inject(Injector)

  readonly valueInput = input('', { alias: 'value' })
  /** Shown in the preview while the value is empty. */
  readonly placeholder = input('')
  readonly activateOn = input<IvEditableActivation>('click')
  readonly disabled = input(false)
  /** Names the field; the preview reads it with the value, as "Title: Draft". */
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' })
  readonly class = input('')

  readonly valueChange = output<string>()
  /** Fires when Enter or blur saves, with the saved text. */
  readonly save = output<string>()
  /** Fires when Escape drops the draft. */
  readonly cancel = output<void>()

  readonly value = linkedSignal(() => this.valueInput() ?? '')
  readonly editing = signal(false)
  protected readonly draft = signal('')
  private readonly formDisabled = signal(false)
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled())
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field')
  private readonly preview = viewChild<ElementRef<HTMLButtonElement>>('preview')
  /** Set while focus returns to the preview, so activateOn focus does not reopen it. */
  private returning = false

  protected readonly previewLabel = computed(() => {
    const label = this.ariaLabel()
    return label ? `${label}: ${this.value() || this.placeholder()}` : null
  })
  protected readonly classes = computed(() => cn('flex w-full min-w-0', this.class()))

  private onChange = (_: string) => {}
  onTouched = () => {}

  /** Opens the input with the current value, focused and selected. */
  edit() {
    if (this.isDisabled() || this.editing()) return
    this.draft.set(this.value())
    this.editing.set(true)
    afterNextRender(
      () => {
        const el = this.field()?.nativeElement
        el?.focus()
        el?.select()
      },
      { injector: this.injector },
    )
  }

  /** Saves the draft. `refocus` returns focus to the preview (after a key, not after blur). */
  submit(refocus = true) {
    if (!this.editing()) return
    this.editing.set(false)
    const text = this.draft()
    if (text !== this.value()) {
      this.value.set(text)
      this.onChange(text)
      this.valueChange.emit(text)
    }
    this.save.emit(text)
    if (refocus) this.refocus()
  }

  /** Drops the draft and keeps the value. */
  discard() {
    if (!this.editing()) return
    this.editing.set(false)
    this.cancel.emit()
    this.refocus()
  }

  protected onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') this.submit()
    else if (event.key === 'Escape') this.discard()
    else return
    event.preventDefault()
  }

  protected onPreviewFocus() {
    if (this.returning) this.returning = false
    else if (this.activateOn() === 'focus') this.edit()
  }

  private refocus() {
    this.returning = true
    afterNextRender(
      () => {
        this.preview()?.nativeElement.focus()
        this.returning = false
      },
      { injector: this.injector },
    )
  }

  writeValue(value: string | null) { this.value.set(value ?? '') }
  registerOnChange(fn: (_: string) => void) { this.onChange = fn }
  registerOnTouched(fn: () => void) { this.onTouched = fn }
  setDisabledState(isDisabled: boolean) { this.formDisabled.set(isDisabled) }
}

export const IV_EDITABLE_IMPORTS = [IvEditable] as const

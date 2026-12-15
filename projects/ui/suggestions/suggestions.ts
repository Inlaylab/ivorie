import { ChangeDetectionStrategy, Component, Directive, ElementRef, computed, inject, input, output } from '@angular/core'
import { ButtonVariants, buttonVariants } from '@inlaylab/ivorie/button'
import { cn } from '@inlaylab/ivorie/core'

/** A row of prompt chips that scrolls sideways. A click on a chip emits its prompt through `pick`. */
@Component({
  selector: 'iv-suggestions',
  host: {
    'data-slot': 'suggestions',
    role: 'group',
    '[attr.aria-label]': 'label()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvSuggestions {
  /** Names the group for screen readers. */
  readonly label = input('Suggestions')
  readonly class = input('')
  /** The prompt of the chip that was clicked. */
  readonly pick = output<string>()

  protected readonly classes = computed(() => cn('cn-suggestions no-scrollbar flex w-full items-center overflow-x-auto scroll-fade-x', this.class()))
}

/** One prompt chip. It emits `value`, or its own text when `value` is not set. Outline and sm unless set. */
@Directive({
  selector: 'button[ivSuggestion]',
  host: {
    type: 'button',
    'data-slot': 'suggestion',
    '[class]': 'classes()',
    '(click)': 'select()',
  },
})
export class IvSuggestion {
  /** The prompt to emit. Defaults to the button's text. */
  readonly value = input<string>()
  readonly variant = input<ButtonVariants['variant']>('outline')
  readonly size = input<ButtonVariants['size']>('sm')
  readonly class = input('')

  private readonly group = inject(IvSuggestions)
  private readonly el = inject<ElementRef<HTMLButtonElement>>(ElementRef)

  protected readonly classes = computed(() =>
    cn(buttonVariants({ variant: this.variant(), size: this.size() }), 'shrink-0 rounded-full', this.class()),
  )

  protected select(): void {
    this.group.pick.emit(this.value() ?? this.el.nativeElement.textContent!.trim())
  }
}

export const IV_SUGGESTIONS_IMPORTS = [IvSuggestions, IvSuggestion] as const

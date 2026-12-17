import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core'
import { type ButtonVariants, buttonVariants } from '@inlaylab/ivorie/button'
import { cn, ivCopy } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'

/**
 * Copies `value`, shows a check for two seconds and announces it. Add text inside for a labelled button, with
 * `size="sm"`.
 */
@Component({
  selector: 'button[ivCopyButton]',
  imports: [IvIcon],
  host: {
    type: 'button',
    'data-slot': 'copy-button',
    '[attr.data-copied]': 'clipboard.copied() ? "" : null',
    '[attr.aria-label]': 'clipboard.copied() ? copiedLabel() : label()',
    '[class]': 'classes()',
    '(click)': 'clipboard.copy(value())',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (clipboard.copied()) {
      <svg ivIcon="check" aria-hidden="true"></svg>
    } @else {
      <svg ivIcon="copy" aria-hidden="true"></svg>
    }
    <ng-content />
    <span aria-live="polite" class="sr-only">{{ clipboard.copied() ? copiedLabel() : '' }}</span>`,
})
export class IvCopyButton {
  readonly value = input.required<string>()
  readonly label = input('Copy')
  readonly copiedLabel = input('Copied')
  readonly variant = input<ButtonVariants['variant']>('ghost')
  readonly size = input<ButtonVariants['size']>('icon-sm')
  readonly class = input('')

  protected readonly clipboard = ivCopy()
  protected readonly classes = computed(() =>
    cn(buttonVariants({ variant: this.variant(), size: this.size() }), 'cn-copy-button', this.class()),
  )
}

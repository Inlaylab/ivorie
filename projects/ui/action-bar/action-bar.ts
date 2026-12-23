import { ChangeDetectionStrategy, Component, computed, input, numberAttribute, output } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'

/**
 * A bar that floats at the bottom while items are selected: the count, your actions and a way to clear. Put it at
 * the end of the box that holds the selectable list.
 */
@Component({
  selector: 'iv-action-bar',
  imports: [IvIcon],
  host: { 'data-slot': 'action-bar', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span aria-live="polite" class="sr-only">{{ count() ? countLabel()(count()) : '' }}</span>
    @if (count()) {
      <div
        data-slot="action-bar-bar"
        role="group"
        [attr.aria-label]="ariaLabel()"
        class="cn-action-bar motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 pointer-events-auto flex max-w-full flex-wrap items-center gap-2"
        (keydown.escape)="cleared.emit()"
      >
        <span aria-hidden="true" class="cn-action-bar-count tabular-nums">{{ countLabel()(count()) }}</span>
        <ng-content />
        <button
          type="button"
          class="cn-action-bar-clear grid size-8 place-items-center outline-none [&_svg]:size-4"
          [attr.aria-label]="clearLabel()"
          (click)="cleared.emit()"
        >
          <svg ivIcon="x" aria-hidden="true"></svg>
        </button>
      </div>
    }
  `,
})
export class IvActionBar {
  /** How many items are selected. The bar shows when it is above 0. */
  readonly count = input.required({ transform: numberAttribute })
  readonly countLabel = input<(count: number) => string>((n) => `${n} selected`)
  readonly clearLabel = input('Clear selection')
  readonly ariaLabel = input('Selection actions', { alias: 'aria-label' })
  readonly class = input('')
  /** The person asked to clear the selection (button or Escape). */
  readonly cleared = output<void>()

  protected readonly classes = computed(() =>
    cn('pointer-events-none sticky bottom-4 z-40 flex w-full justify-center', this.class()),
  )
}

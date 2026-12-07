import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, numberAttribute } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'

/**
 * Text with a light that sweeps across it, for "thinking" and "searching" states. Under reduced motion the
 * text stays still and plain. The text is read as is: give the busy state its own `aria-busy` or status.
 */
@Component({
  selector: 'iv-shimmer',
  host: {
    'data-slot': 'shimmer',
    '[attr.data-active]': 'active() ? "" : null',
    '[style.--shimmer-duration]': 'duration() + "s"',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvShimmer {
  /** Shimmers while true; plain text when false. */
  readonly active = input(true, { transform: booleanAttribute })
  /** Seconds for one sweep. */
  readonly duration = input(2, { transform: numberAttribute })
  readonly class = input('')

  protected readonly classes = computed(() => cn('inline-block', this.active() && 'shimmer', this.class()))
}

import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'

/**
 * A quiet background of dots, a grid or lines. Put it first inside a `relative isolate` box. `fade` clears the
 * edges. Set `--iv-pattern-gap` and `--iv-pattern-color` to change it.
 */
@Component({
  selector: 'iv-pattern',
  host: {
    'data-slot': 'pattern',
    'aria-hidden': 'true',
    '[attr.data-variant]': 'variant()',
    '[attr.data-fade]': 'fade() ? "" : null',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
})
export class IvPattern {
  readonly variant = input<'dots' | 'grid' | 'lines'>('dots')
  readonly fade = input(false, { transform: booleanAttribute })
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-pattern pointer-events-none absolute inset-0 -z-10', this.class()))
}

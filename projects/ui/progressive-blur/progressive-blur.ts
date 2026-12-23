import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'

const SIDES = {
  top: 'inset-x-0 top-0 h-16',
  bottom: 'inset-x-0 bottom-0 h-16',
  left: 'inset-y-0 left-0 w-16',
  right: 'inset-y-0 right-0 w-16',
}

/**
 * A soft edge where content scrolls away: the blur grows toward one side. Put it in a `relative` box over the
 * scrolling content. It is decoration and takes no clicks.
 */
@Component({
  selector: 'iv-progressive-blur',
  host: { 'data-slot': 'progressive-blur', 'aria-hidden': 'true', '[attr.data-side]': 'side()', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (blur of [1, 2, 4, 8]; track blur) {
      <div
        class="absolute inset-0 backdrop-blur-(--iv-blur) [mask-image:linear-gradient(to_var(--iv-blur-to),transparent_var(--iv-blur-start),black_var(--iv-blur-end))]"
        [style.--iv-blur]="blur + 'px'"
        [style.--iv-blur-to]="side()"
        [style.--iv-blur-start]="$index * 20 + '%'"
        [style.--iv-blur-end]="$index * 20 + 40 + '%'"
      ></div>
    }
  `,
})
export class IvProgressiveBlur {
  readonly side = input<keyof typeof SIDES>('bottom')
  readonly class = input('')

  protected readonly classes = computed(() => cn('pointer-events-none absolute z-10 block', SIDES[this.side()], this.class()))
}

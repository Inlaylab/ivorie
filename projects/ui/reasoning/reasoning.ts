import { ChangeDetectionStrategy, Component, booleanAttribute, computed, effect, numberAttribute, input, linkedSignal, signal, untracked } from '@angular/core'
import { IV_COLLAPSIBLE_IMPORTS } from '@inlaylab/ivorie/collapsible'
import { cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IvShimmer } from '@inlaylab/ivorie/shimmer'

/** A model's thinking: open while it streams, folded to one line with its duration when done. */
@Component({
  selector: 'iv-reasoning',
  imports: [...IV_COLLAPSIBLE_IMPORTS, IvIcon, IvShimmer],
  host: { 'data-slot': 'reasoning', '[attr.data-streaming]': 'streaming() ? "" : null', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-collapsible [(open)]="open">
      <button ivCollapsibleTrigger class="text-muted-foreground hover:text-foreground flex min-h-6 cursor-pointer items-center gap-1.5">
        @if (streaming()) {
          <iv-shimmer>Thinking</iv-shimmer>
        } @else {
          <span>{{ title() }}</span>
        }
        <svg ivIcon="chevron-right" class="size-3.5 transition-transform" [class.rotate-90]="open()"></svg>
      </button>
      <iv-collapsible-content>
        <div data-slot="reasoning-content" class="cn-reasoning-content"><ng-content /></div>
      </iv-collapsible-content>
    </iv-collapsible>
  `,
})
export class IvReasoning {
  readonly streaming = input(false, { transform: booleanAttribute })
  /** Seconds the model thought. Measured from `streaming` when not set. */
  readonly duration = input<number | undefined, unknown>(undefined, { transform: (v) => (v == null || v === '' ? undefined : numberAttribute(v)) })
  readonly class = input('')

  /** Follows `streaming`; a click overrides it until streaming changes again. */
  protected readonly open = linkedSignal(() => this.streaming())
  private readonly measured = signal<number | undefined>(undefined)
  private started: number | undefined

  protected readonly title = computed(() => {
    const seconds = this.duration() ?? this.measured()
    return seconds === undefined ? 'Reasoning' : `Thought for ${seconds}s`
  })
  protected readonly classes = computed(() => cn('cn-reasoning block text-sm', this.class()))

  constructor() {
    effect(() => {
      const streaming = this.streaming()
      untracked(() => {
        if (streaming) this.started = Date.now()
        else if (this.started !== undefined) {
          this.measured.set(Math.max(1, Math.round((Date.now() - this.started) / 1000)))
          this.started = undefined
        }
      })
    })
  }
}

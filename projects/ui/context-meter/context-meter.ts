import { ChangeDetectionStrategy, Component, LOCALE_ID, computed, inject, input, numberAttribute } from '@angular/core'
import { buttonVariants } from '@inlaylab/ivorie/button'
import { cn } from '@inlaylab/ivorie/core'
import { IV_HOVER_CARD_IMPORTS } from '@inlaylab/ivorie/hover-card'
import { IvMeter } from '@inlaylab/ivorie/meter'

/** One line of the breakdown, such as input or output tokens. */
export interface IvContextUsage {
  label: string
  tokens: number
}

/**
 * How much of a model's context window is used: a small button with a ring and the share, and a hover card
 * with a meter and the breakdown. It warns from 75% and turns bad from 90%.
 */
@Component({
  selector: 'iv-context-meter',
  imports: [...IV_HOVER_CARD_IMPORTS, IvMeter],
  host: { class: 'inline-block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-hover-card>
      <button
        ivHoverCardTrigger
        type="button"
        data-slot="context-meter"
        [attr.data-status]="status()"
        [attr.aria-label]="'Context: ' + percent() + '% used'"
        [class]="classes()"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" class="size-3.5 -rotate-90" fill="none" stroke="currentColor" stroke-width="2.5">
          <circle cx="8" cy="8" r="6" class="opacity-20" />
          <circle cx="8" cy="8" r="6" pathLength="100" [attr.stroke-dasharray]="percent() + ' 100'" />
        </svg>
        {{ percent() }}%</button>
      <iv-hover-card-content class="flex w-64 flex-col gap-3">
        <iv-meter
          label="Context"
          [value]="used()"
          [max]="max()"
          [low]="max() * 0.75"
          [high]="max() * 0.9"
          [optimum]="0"
          [valueText]="summary()"
        />
        @if (breakdown().length) {
          <dl class="flex flex-col gap-1 text-sm">
            @for (row of breakdown(); track row.label) {
              <div class="flex justify-between gap-3">
                <dt class="text-muted-foreground">{{ row.label }}</dt>
                <dd class="tabular-nums">{{ compact(row.tokens) }}</dd>
              </div>
            }
          </dl>
        }
      </iv-hover-card-content>
    </iv-hover-card>
  `,
})
export class IvContextMeter {
  /** Tokens in the context now. */
  readonly used = input.required<number, unknown>({ transform: numberAttribute })
  /** Size of the model's context window, in tokens. */
  readonly max = input.required<number, unknown>({ transform: numberAttribute })
  readonly breakdown = input<readonly IvContextUsage[]>([])
  readonly class = input('')

  private readonly format = new Intl.NumberFormat(inject(LOCALE_ID), { notation: 'compact' })

  protected readonly percent = computed(() => (this.max() > 0 ? Math.round((this.used() / this.max()) * 100) : 0))
  protected readonly status = computed(() => (this.percent() >= 90 ? 'bad' : this.percent() >= 75 ? 'warn' : 'good'))
  protected readonly summary = computed(() => `${this.compact(this.used())} of ${this.compact(this.max())} tokens`)
  protected readonly classes = computed(() =>
    cn(
      buttonVariants({ variant: 'ghost', size: 'sm' }),
      'tabular-nums data-[status=bad]:text-destructive data-[status=warn]:text-orange-700 dark:data-[status=warn]:text-orange-400',
      this.class(),
    ),
  )

  protected compact(tokens: number): string {
    return this.format.format(tokens)
  }
}

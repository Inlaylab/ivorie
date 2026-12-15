import { ChangeDetectionStrategy, Component, DestroyRef, LOCALE_ID, afterNextRender, computed, inject, input, signal } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'
import { IV_TOOLTIP_IMPORTS } from '@inlaylab/ivorie/tooltip'

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 86_400_000],
  ['month', 30 * 86_400_000],
  ['week', 7 * 86_400_000],
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
]

/** "3 minutes ago", "yesterday", "in 2 hours": the largest whole unit, in the locale's words. Under a minute is "now". */
export function relativeTime(date: Date, now: Date, locale: string): string {
  const diff = date.getTime() - now.getTime()
  const format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  for (const [unit, ms] of UNITS) if (Math.abs(diff) >= ms) return format.format(Math.trunc(diff / ms), unit)
  return format.format(0, 'second')
}

/**
 * A date as "3 minutes ago", with the exact time in a tooltip. The server and the first render show the
 * exact time, so hydration does not change the text; the browser then switches to relative and updates
 * every minute.
 */
@Component({
  selector: 'iv-relative-time',
  imports: [IV_TOOLTIP_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-tooltip>
      <time ivTooltipTrigger data-slot="relative-time" tabindex="0" [attr.datetime]="iso()" [class]="classes()">{{ text() }}</time>
      <iv-tooltip-content>{{ exact() }}</iv-tooltip-content>
    </iv-tooltip>
  `,
})
export class IvRelativeTime {
  /** A `Date`, an ISO string or a timestamp. */
  readonly date = input.required<Date | string | number>()
  readonly class = input('')

  private readonly locale = inject(LOCALE_ID)
  private readonly now = signal<Date | null>(null)
  private readonly value = computed(() => new Date(this.date()))
  protected readonly iso = computed(() => this.value().toISOString())
  protected readonly exact = computed(() =>
    new Intl.DateTimeFormat(this.locale, { dateStyle: 'medium', timeStyle: 'short' }).format(this.value()),
  )
  protected readonly text = computed(() => {
    const now = this.now()
    return now ? relativeTime(this.value(), now, this.locale) : this.exact()
  })
  protected readonly classes = computed(() => cn('rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50', this.class()))

  constructor() {
    let timer: ReturnType<typeof setInterval> | undefined
    afterNextRender(() => {
      this.now.set(new Date())
      timer = setInterval(() => this.now.set(new Date()), 60_000)
    })
    inject(DestroyRef).onDestroy(() => clearInterval(timer))
  }
}

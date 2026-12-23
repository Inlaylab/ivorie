import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IvAnimatedNumber } from '@inlaylab/ivorie/animated-number'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IvSparkline } from '@inlaylab/ivorie/sparkline'
import { IV_TOGGLE_GROUP_IMPORTS } from '@inlaylab/ivorie/toggle-group'
import { usage } from '../data'

type Range = keyof typeof usage

/** API requests over a week or a day. */
@Component({
  selector: 'app-features-01-usage',
  imports: [IvAnimatedNumber, IV_CARD_IMPORTS, IvSparkline, IV_TOGGLE_GROUP_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <iv-card class="h-full">
      <iv-card-header>
        <iv-card-title><h3>Usage as it happens</h3></iv-card-title>
        <iv-card-description>Requests per route and per key, no sampling.</iv-card-description>
      </iv-card-header>
      <iv-card-content class="flex flex-1 flex-col gap-3">
        <iv-toggle-group [deselectable]="false" variant="outline" aria-label="Range" [value]="range()" (valueChange)="pick($event)">
          <button ivToggleGroupItem value="7d" class="h-11">{{ usage['7d'].label }}</button>
          <button ivToggleGroupItem value="24h" class="h-11">{{ usage['24h'].label }}</button>
        </iv-toggle-group>
        <p>
          <iv-animated-number class="block text-3xl font-semibold" data-testid="requests" [value]="total()" />
          <span class="text-muted-foreground">requests in {{ usage[range()].label }}</span>
        </p>
        <svg ivSparkline type="area" class="text-primary mt-auto h-20 w-full" [data]="usage[range()].points"></svg>
      </iv-card-content>
    </iv-card>
  `,
})
export class UsageCard {
  protected readonly usage = usage
  protected readonly range = signal<Range>('7d')
  protected readonly total = computed(() => usage[this.range()].points.reduce((a, b) => a + b, 0))

  protected pick(value: unknown): void {
    if (value === '7d' || value === '24h') this.range.set(value)
  }
}

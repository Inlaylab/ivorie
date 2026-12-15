import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core'
import { NgIcon } from '@ng-icons/core'
import { lucideShoppingCart, lucideTimer, lucideUsers, lucideWallet } from '@ng-icons/lucide'
import { IvDelta } from '@inlaylab/ivorie/delta'
import { IvSparkline } from '@inlaylab/ivorie/sparkline'
import { IV_STAT_IMPORTS } from '@inlaylab/ivorie/stat'
import type { Kpi } from '../data'

const ICONS = { revenue: lucideWallet, users: lucideUsers, orders: lucideShoppingCart, latency: lucideTimer }

/** One KPI tile: icon, label, value with its change, a sparkline and a note. */
@Component({
  selector: 'app-stats-01-kpi-card',
  imports: [NgIcon, IV_STAT_IMPORTS, IvDelta, IvSparkline],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-stat class="h-full">
      <iv-stat-header>
        <iv-stat-icon><ng-icon [svg]="icon()" /></iv-stat-icon>
        <iv-stat-label>{{ kpi().label }}</iv-stat-label>
      </iv-stat-header>
      <iv-stat-value>{{ kpi().value }} <iv-delta [value]="kpi().delta" [invert]="kpi().invert ?? false" /></iv-stat-value>
      <div class="flex items-end justify-between gap-3">
        <iv-stat-description>{{ kpi().note }}</iv-stat-description>
        <svg ivSparkline [data]="kpi().trend" type="area"></svg>
      </div>
    </iv-stat>
  `,
})
export class KpiCard {
  readonly kpi = input.required<Kpi>()
  protected readonly icon = computed(() => ICONS[this.kpi().icon])
}

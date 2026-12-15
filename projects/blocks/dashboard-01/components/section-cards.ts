import { ChangeDetectionStrategy, Component } from '@angular/core'
import { NgIcon } from '@ng-icons/core'
import { lucideTrendingDown, lucideTrendingUp } from '@ng-icons/lucide'
import { IvBadge } from '@inlaylab/ivorie/badge'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'

/** Four stat cards. Feed them from your API. */
@Component({
  selector: 'app-dashboard-01-section-cards',
  imports: [NgIcon, IvBadge, IV_CARD_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid grid-cols-1 gap-4 px-4 lg:px-6 @md/main:grid-cols-2 @5xl/main:grid-cols-4' },
  template: `
    @for (s of stats; track s.label) {
      <iv-card class="@container/card">
        <iv-card-header>
          <iv-card-description>{{ s.label }}</iv-card-description>
          <iv-card-title class="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{{ s.value }}</iv-card-title>
          <iv-card-action>
            <iv-badge variant="outline"><ng-icon [svg]="s.up ? icons.up : icons.down" size="14" />{{ s.change }}</iv-badge>
          </iv-card-action>
        </iv-card-header>
        <iv-card-footer class="flex-col items-start gap-1.5 text-sm">
          <div class="line-clamp-1 flex gap-2 font-medium">{{ s.trend }} <ng-icon [svg]="s.up ? icons.up : icons.down" size="16" /></div>
          <div class="text-muted-foreground">{{ s.note }}</div>
        </iv-card-footer>
      </iv-card>
    }
  `,
})
export class SectionCards {
  protected readonly icons = { up: lucideTrendingUp, down: lucideTrendingDown }
  protected readonly stats = [
    { label: 'Published this month', value: '18', change: '+12.5%', up: true, trend: 'Up from 16 in May', note: 'Sections signed off by a reviewer' },
    { label: 'In review', value: '9', change: '-18%', up: false, trend: 'Down from 11 last week', note: 'Waiting on a reviewer' },
    { label: 'Visitors', value: '12,480', change: '+8.1%', up: true, trend: 'Readers of published documents', note: 'Last 90 days' },
    { label: 'Review time', value: '2.4 days', change: '-0.6 days', up: false, trend: 'Faster than last month', note: 'From draft to sign-off' },
  ]
}

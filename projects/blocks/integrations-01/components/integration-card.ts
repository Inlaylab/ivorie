import { ChangeDetectionStrategy, Component, input, output } from '@angular/core'
import { IvBadge } from '@inlaylab/ivorie/badge'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import type { Integration } from '../data'

/** One service with its connect button. The letter mark stands in for a logo. */
@Component({
  selector: 'app-integrations-01-card',
  imports: [IvBadge, IvButton, IV_CARD_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <article class="h-full">
      <iv-card class="h-full">
        <iv-card-header class="gap-3">
          <div class="flex items-center gap-3">
            <span class="bg-muted font-heading grid size-10 shrink-0 place-items-center rounded-lg border font-semibold" aria-hidden="true">{{ item().name[0] }}</span>
            <div>
              <h2 class="font-heading font-semibold">{{ item().name }}</h2>
              <p class="text-muted-foreground text-sm">{{ item().category }}</p>
            </div>
          </div>
          <p class="text-sm">{{ item().summary }}</p>
        </iv-card-header>
        <iv-card-content class="mt-auto flex min-h-11 items-center justify-between gap-2">
          <button ivButton class="min-h-11" [variant]="item().connected ? 'outline' : 'default'" [attr.aria-label]="(item().connected ? 'Disconnect ' : 'Connect ') + item().name" (click)="toggled.emit()">
            {{ item().connected ? 'Disconnect' : 'Connect' }}
          </button>
          @if (item().connected) {
            <iv-badge variant="secondary">Connected</iv-badge>
          }
        </iv-card-content>
      </iv-card>
    </article>
  `,
})
export class IntegrationCard {
  readonly item = input.required<Integration>()
  readonly toggled = output<void>()
}

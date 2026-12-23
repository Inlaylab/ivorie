import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IvStatus } from '@inlaylab/ivorie/status'
import { builds } from '../data'

/** The last builds: any of them can be the live one. */
@Component({
  selector: 'app-features-01-rollback',
  imports: [IvButton, IV_CARD_IMPORTS, IvStatus],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <iv-card class="h-full">
      <iv-card-header>
        <iv-card-title><h3>Roll back in one step</h3></iv-card-title>
        <iv-card-description>Every build is kept. Pick one and it serves traffic again.</iv-card-description>
      </iv-card-header>
      <iv-card-content>
        <ul class="divide-y">
          @for (b of builds; track b.build) {
            <li class="flex min-h-15 flex-wrap items-center gap-x-3 gap-y-1 py-2">
              <span class="min-w-40 flex-1">
                <span class="block font-medium">{{ b.commit }}</span>
                <span class="text-muted-foreground block text-xs">Build {{ b.build }} by {{ b.author }}</span>
              </span>
              <!-- One button that stays, so focus is not lost when its build goes live. -->
              <button ivButton variant="outline" class="h-11" [attr.aria-disabled]="live() === b.build" (click)="live.set(b.build)">
                @if (live() === b.build) {
                  <iv-status [statusLabel]="'build ' + b.build">Live</iv-status>
                } @else {
                  Roll back to {{ b.build }}
                }
              </button>
            </li>
          }
        </ul>
        <p class="sr-only" role="status" data-testid="live-build">Build {{ live() }} is live.</p>
      </iv-card-content>
    </iv-card>
  `,
})
export class RollbackCard {
  protected readonly builds = builds
  protected readonly live = signal(builds[0].build)
}

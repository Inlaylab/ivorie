import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { IvBadge } from '@inlaylab/ivorie/badge'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IvLabel } from '@inlaylab/ivorie/input'
import { IvSwitch } from '@inlaylab/ivorie/switch'
import { type Plan, plans } from './data'

export const meta = {
  title: 'Pricing 01',
  description: 'Three plan cards, one recommended, with a monthly and yearly switch.',
  category: 'pricing',
  tags: ['marketing', 'plans', 'switch'],
}

/** The plan cards. Replace `plans` with your own and start checkout in `choose`. */
@Component({
  selector: 'app-pricing-01',
  imports: [IvBadge, IvButton, IV_CARD_IMPORTS, IvIcon, IvLabel, IvSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-12 md:py-16' },
  template: `
    <div class="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
      <header class="flex flex-col gap-3">
        <h2 class="cn-font-heading text-2xl font-semibold tracking-tight @2xl:text-3xl">Pricing</h2>
        <p class="text-muted-foreground max-w-prose">Priced per seat. Start on Hobby for free and move up when a second person joins.</p>
        <div class="flex min-h-11 items-center gap-3">
          <iv-switch id="pricing-01-yearly" [checked]="yearly()" (checkedChange)="yearly.set($event)" />
          <label ivLabel for="pricing-01-yearly" class="min-h-11">Pay yearly and save 20%</label>
        </div>
      </header>
      <div class="grid grid-cols-1 gap-4 @3xl:grid-cols-3">
        @for (p of plans; track p.name) {
          <iv-card [emphasis]="p.recommended ? 'hero' : 'default'">
            <iv-card-header>
              <iv-card-title><h3>{{ p.name }}</h3></iv-card-title>
              <iv-card-description>{{ p.text }}</iv-card-description>
              @if (p.recommended) {
                <iv-card-action><iv-badge variant="secondary" data-testid="recommended">Recommended</iv-badge></iv-card-action>
              }
            </iv-card-header>
            <iv-card-content class="flex flex-1 flex-col gap-4">
              <div>
                <p>
                  <span class="text-4xl font-semibold tracking-tight tabular-nums" data-testid="price">\${{ yearly() ? p.yearly : p.monthly }}</span>
                  <span class="text-muted-foreground text-sm"> per seat a month</span>
                </p>
                <p class="text-muted-foreground text-sm">{{ billing(p) }}</p>
              </div>
              <ul class="flex flex-col gap-2 text-sm">
                @for (f of p.features; track f) {
                  <li class="flex items-start gap-2">
                    <svg ivIcon="check" aria-hidden="true" class="mt-0.5 size-4 shrink-0"></svg>
                    {{ f }}
                  </li>
                }
              </ul>
            </iv-card-content>
            <iv-card-footer>
              <button ivButton class="min-h-11 w-full" [variant]="p.recommended ? 'default' : 'outline'" (click)="choose(p)">Choose {{ p.name }}</button>
            </iv-card-footer>
          </iv-card>
        }
      </div>
      <p class="text-sm empty:hidden" aria-live="polite" data-testid="chosen">
        @if (chosen(); as name) {
          {{ name }}, billed {{ yearly() ? 'yearly' : 'monthly' }}, is selected. You pay nothing until you confirm.
        }
      </p>
    </div>
  `,
})
export class Pricing01 {
  protected readonly plans = plans
  protected readonly yearly = signal(false)
  protected readonly chosen = signal<string | null>(null)

  protected billing(p: Plan): string {
    if (!p.monthly) return 'Free, no card needed'
    return this.yearly() ? `$${p.yearly * 12} per seat, billed once a year` : 'Billed every month'
  }

  protected choose(p: Plan): void {
    // Start your checkout here.
    this.chosen.set(p.name)
  }
}

import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IvSlider } from '@inlaylab/ivorie/slider'
import { estimate, rate } from './data'

export const meta = {
  title: 'Pricing 03',
  description: 'A price estimator for one plan: sliders for seats and build minutes, with the monthly total broken down.',
  category: 'pricing',
  tags: ['marketing', 'calculator', 'slider'],
}

/** The estimator. Change `rate` to your prices. */
@Component({
  selector: 'app-pricing-03',
  imports: [IvButton, IV_CARD_IMPORTS, IvSlider, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-12 md:py-16' },
  template: `
    <div class="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 md:px-6 @3xl:grid-cols-[1.4fr_1fr] @3xl:gap-12">
      <div class="flex flex-col gap-8">
        <header class="flex flex-col gap-2">
          <h2 class="cn-font-heading text-2xl font-semibold tracking-tight @2xl:text-3xl">Estimate your bill</h2>
          <p class="text-muted-foreground max-w-prose">
            Pro costs \${{ rate.seat }} per seat a month and includes {{ number(rate.includedMinutes) }} build minutes for the team. Each extra 1,000 minutes costs \${{ rate.extraThousand }}.
          </p>
        </header>
        <div class="flex flex-col gap-3">
          <div class="flex justify-between gap-3 text-sm">
            <span class="font-medium">Seats</span>
            <span class="tabular-nums">{{ seats() }}</span>
          </div>
          <iv-slider aria-label="Seats" class="py-3" [min]="1" [max]="rate.maxSeats" [value]="[seats()]" (valueChange)="seats.set($event[0])" />
        </div>
        <div class="flex flex-col gap-3">
          <div class="flex justify-between gap-3 text-sm">
            <span class="font-medium">Build minutes a month</span>
            <span class="tabular-nums">{{ number(minutes()) }}</span>
          </div>
          <iv-slider aria-label="Build minutes a month" class="py-3" [max]="rate.maxMinutes" [step]="500" [value]="[minutes()]" (valueChange)="minutes.set($event[0])" />
        </div>
      </div>
      <iv-card class="self-start">
        <iv-card-header>
          <iv-card-title><h3>Pro, per month</h3></iv-card-title>
          <iv-card-description>Before tax.</iv-card-description>
        </iv-card-header>
        <iv-card-content class="flex flex-col gap-4">
          <p class="text-4xl font-semibold tracking-tight tabular-nums" aria-live="polite" data-testid="total">\${{ bill().total }}</p>
          <dl class="flex flex-col gap-2 border-t pt-4 text-sm">
            <div class="flex justify-between gap-3">
              <dt class="text-muted-foreground">Seats</dt>
              <dd class="tabular-nums">\${{ bill().seats }}</dd>
            </div>
            <div class="flex justify-between gap-3">
              <dt class="text-muted-foreground">Extra build minutes</dt>
              <dd class="tabular-nums">\${{ bill().extra }}</dd>
            </div>
          </dl>
        </iv-card-content>
        <iv-card-footer>
          <a ivButton routerLink="." class="min-h-11 w-full">Start with Pro</a>
        </iv-card-footer>
      </iv-card>
    </div>
  `,
})
export class Pricing03 {
  protected readonly rate = rate
  protected readonly seats = signal(5)
  protected readonly minutes = signal(4000)
  protected readonly bill = computed(() => estimate(this.seats(), this.minutes()))

  protected number(v: number): string {
    return v.toLocaleString('en-US')
  }
}

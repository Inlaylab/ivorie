import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IvMeter } from '@inlaylab/ivorie/meter'
import { IvSlider } from '@inlaylab/ivorie/slider'
import { IvSwitch } from '@inlaylab/ivorie/switch'
import { RollbackCard } from './components/rollback-card'
import { UsageCard } from './components/usage-card'
import { agents, spend } from './data'

export const meta = {
  title: 'Features 01',
  description: 'A bento grid with four live demos: roll back a build, switch a usage range, turn agents on and set a spend limit.',
  category: 'features',
  tags: ['marketing', 'bento', 'demo'],
}

/** The feature grid. Each card holds a small working demo. */
@Component({
  selector: 'app-features-01',
  imports: [IV_CARD_IMPORTS, IvMeter, IvSlider, IvSwitch, RollbackCard, UsageCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <section class="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-16 md:px-6 @4xl:py-24">
      <div class="flex max-w-2xl flex-col gap-3">
        <h2 class="cn-font-heading text-3xl font-semibold tracking-tight text-balance @3xl:text-4xl">What you get after the first deploy</h2>
        <p class="text-muted-foreground text-lg">Try them here. Nothing on this page touches a real service.</p>
      </div>
      <div class="grid grid-cols-1 gap-4 @3xl:grid-cols-5">
        <app-features-01-rollback class="@3xl:col-span-3" />
        <app-features-01-usage class="@3xl:col-span-2" />

        <iv-card class="@3xl:col-span-2">
          <iv-card-header>
            <iv-card-title><h3>Spend limit</h3></iv-card-title>
            <iv-card-description>Acme stops agent runs before the bill passes it.</iv-card-description>
          </iv-card-header>
          <iv-card-content class="flex flex-col gap-6">
            <iv-meter label="This month" [value]="used" [max]="limit()[0]" [valueText]="'$' + used + ' of $' + limit()[0]" />
            <iv-slider class="py-4" aria-label="Spend limit in dollars" [min]="350" [max]="1000" [step]="50" [value]="limit()" (valueChange)="limit.set($event)" />
          </iv-card-content>
        </iv-card>

        <iv-card class="@3xl:col-span-3">
          <iv-card-header>
            <iv-card-title><h3>Agents you switch on</h3></iv-card-title>
            <iv-card-description data-testid="agents-on">{{ on() }} of {{ team().length }} on</iv-card-description>
          </iv-card-header>
          <iv-card-content>
            <ul class="divide-y">
              @for (a of team(); track a.id) {
                <li class="flex min-h-14 items-center gap-4 py-2">
                  <span class="min-w-0 flex-1">
                    <span class="block font-medium">{{ a.name }}</span>
                    <span class="text-muted-foreground block text-xs">{{ a.task }}</span>
                  </span>
                  <iv-switch [aria-label]="a.name" [checked]="a.on" (checkedChange)="toggle(a.id, $event)" />
                </li>
              }
            </ul>
          </iv-card-content>
        </iv-card>
      </div>
    </section>
  `,
})
export class Features01 {
  protected readonly used = spend.used
  protected readonly limit = signal([spend.limit])
  protected readonly team = signal(agents)
  protected readonly on = computed(() => this.team().filter((a) => a.on).length)

  protected toggle(id: string, on: boolean): void {
    this.team.update((all) => all.map((a) => (a.id === id ? { ...a, on } : a)))
  }
}

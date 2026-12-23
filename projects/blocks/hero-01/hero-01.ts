import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IvStatus } from '@inlaylab/ivorie/status'
import { IV_TOGGLE_GROUP_IMPORTS } from '@inlaylab/ivorie/toggle-group'
import { deploys, type Deploy } from './data'

export const meta = {
  title: 'Hero 01',
  description: 'A hero with the copy beside a live deploy list: filter by environment and start a build that goes live.',
  category: 'hero',
  tags: ['marketing', 'landing', 'demo'],
}

const STATE = {
  live: { dot: 'ok', word: 'Live' },
  building: { dot: 'busy', word: 'Building' },
  failed: { dot: 'error', word: 'Failed' },
} as const

/** The hero. The Deploy button only plays a build here; wire it to your API. */
@Component({
  selector: 'app-hero-01',
  imports: [IvButton, IV_CARD_IMPORTS, IvStatus, IV_TOGGLE_GROUP_IMPORTS, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <section class="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 py-16 md:px-6 @4xl:grid-cols-2 @4xl:py-24">
      <div class="flex flex-col items-start gap-6">
        <h1 class="cn-font-heading text-4xl font-semibold tracking-tight text-balance @3xl:text-5xl">Deploy your API and agents from one place</h1>
        <p class="text-muted-foreground max-w-prose text-lg">
          Push to a branch and Acme builds it, gives it a preview URL and counts every request. Roll back in one step when a release goes wrong.
        </p>
        <div class="flex flex-wrap gap-3">
          <a ivButton class="h-11 px-5" routerLink="." fragment="start">Start deploying</a>
          <a ivButton variant="outline" class="h-11 px-5" routerLink="." fragment="docs">Read the docs</a>
        </div>
      </div>

      <iv-card>
        <iv-card-header>
          <iv-card-title><h2>Deploys</h2></iv-card-title>
          <iv-card-description>acme-labs, last builds</iv-card-description>
          <iv-card-action><button ivButton class="h-11" (click)="deploy()">Deploy api</button></iv-card-action>
        </iv-card-header>
        <iv-card-content class="flex flex-col gap-3">
          <iv-toggle-group [deselectable]="false" variant="outline" aria-label="Environment" [value]="env()" (valueChange)="pick($event)">
            <button ivToggleGroupItem value="all" class="h-11">All</button>
            <button ivToggleGroupItem value="production" class="h-11">Production</button>
            <button ivToggleGroupItem value="preview" class="h-11">Preview</button>
          </iv-toggle-group>
          <ul class="divide-y" aria-live="polite">
            @for (d of shown(); track d.build) {
              <li data-testid="deploy" class="flex items-center gap-3 py-3">
                <span class="min-w-0 flex-1">
                  <span class="block truncate font-medium">{{ d.commit }}</span>
                  <span class="text-muted-foreground block truncate text-xs">{{ d.service }} #{{ d.build }} to {{ d.env }} by {{ d.author }}</span>
                </span>
                <iv-status class="shrink-0 text-xs" [status]="state[d.status].dot" [statusLabel]="'build ' + d.build">{{ state[d.status].word }}</iv-status>
              </li>
            }
          </ul>
        </iv-card-content>
      </iv-card>
    </section>
  `,
})
export class Hero01 {
  protected readonly state = STATE
  protected readonly env = signal('all')
  private readonly list = signal<Deploy[]>(deploys)
  protected readonly shown = computed(() => this.list().filter((d) => this.env() === 'all' || d.env === this.env()))
  private readonly timers: ReturnType<typeof setTimeout>[] = []

  constructor() {
    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout))
  }

  protected pick(value: unknown): void {
    this.env.set(typeof value === 'string' && value ? value : 'all')
  }

  protected deploy(): void {
    const build = this.list()[0].build + 1
    const next: Deploy = { build, service: 'api', env: 'production', author: 'Ana Ruiz', commit: 'Deploy from main', status: 'building' }
    this.list.update((all) => [next, ...all])
    // The new build must show, whatever the filter was.
    this.env.set('all')
    this.timers.push(
      setTimeout(() => this.list.update((all) => all.map((d) => (d.build === build ? { ...d, status: 'live' } : d))), 2000),
    )
  }
}

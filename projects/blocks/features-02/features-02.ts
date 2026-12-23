import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IvCopyButton } from '@inlaylab/ivorie/copy-button'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IV_TOGGLE_GROUP_IMPORTS } from '@inlaylab/ivorie/toggle-group'
import { LogCard } from './components/log-card'
import { hook, regions, secrets } from './data'

export const meta = {
  title: 'Features 02',
  description: 'A bento grid with live demos: a log filtered by level, secrets you reveal, a deploy hook to copy and regions.',
  category: 'features',
  tags: ['marketing', 'bento', 'logs'],
}

/** The second feature grid. */
@Component({
  selector: 'app-features-02',
  imports: [IvButton, IV_CARD_IMPORTS, IvCopyButton, IvIcon, IV_TOGGLE_GROUP_IMPORTS, LogCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <section class="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-16 md:px-6 @4xl:py-24">
      <div class="flex max-w-2xl flex-col gap-3">
        <h2 class="cn-font-heading text-3xl font-semibold tracking-tight text-balance @3xl:text-4xl">Run it without a second tool</h2>
        <p class="text-muted-foreground text-lg">Logs, secrets, hooks and regions sit beside your deploys.</p>
      </div>
      <div class="grid grid-cols-1 gap-4 @3xl:grid-cols-5">
        <app-features-02-log class="@3xl:col-span-3 @3xl:row-span-2" />

        <iv-card class="@3xl:col-span-2">
          <iv-card-header>
            <iv-card-title><h3>Secrets stay hidden</h3></iv-card-title>
            <iv-card-description>Encrypted, and shown only when you ask.</iv-card-description>
          </iv-card-header>
          <iv-card-content>
            <ul class="flex flex-col gap-2">
              @for (s of secrets; track s.name) {
                <li class="flex items-center gap-2">
                  <span class="min-w-0 flex-1 font-mono text-xs">
                    <span class="block font-semibold">{{ s.name }}</span>
                    <span class="text-muted-foreground block wrap-anywhere" data-testid="secret">{{ shown().has(s.name) ? s.value : '••••••••••••' }}</span>
                  </span>
                  <button ivButton variant="ghost" size="icon" class="size-11" [attr.aria-label]="(shown().has(s.name) ? 'Hide ' : 'Show ') + s.name" (click)="reveal(s.name)">
                    <svg [ivIcon]="shown().has(s.name) ? 'eye-off' : 'eye'" aria-hidden="true"></svg>
                  </button>
                </li>
              }
            </ul>
          </iv-card-content>
        </iv-card>

        <iv-card class="@3xl:col-span-2">
          <iv-card-header>
            <iv-card-title><h3>Deploy from anywhere</h3></iv-card-title>
            <iv-card-description>A POST to this URL builds your main branch.</iv-card-description>
          </iv-card-header>
          <iv-card-content>
            <div class="bg-muted flex items-center gap-2 rounded-lg py-1 pr-1 pl-3">
              <code class="min-w-0 flex-1 font-mono text-xs wrap-anywhere">{{ hook }}</code>
              <button ivCopyButton class="size-11" label="Copy deploy hook" [value]="hook"></button>
            </div>
          </iv-card-content>
        </iv-card>

        <iv-card class="@3xl:col-span-5">
          <iv-card-header>
            <iv-card-title><h3>Close to your users</h3></iv-card-title>
            <iv-card-description>Pick a region to see the p95 latency of a cached read there.</iv-card-description>
          </iv-card-header>
          <iv-card-content class="flex flex-wrap items-center justify-between gap-4">
            <iv-toggle-group [deselectable]="false" variant="outline" aria-label="Region" [value]="region().id" (valueChange)="pick($event)">
              @for (r of regions; track r.id) {
                <button ivToggleGroupItem [value]="r.id" class="h-11">{{ r.label }}</button>
              }
            </iv-toggle-group>
            <p role="status">
              <span class="text-3xl font-semibold tabular-nums" data-testid="latency">{{ region().latency }} ms</span>
              <span class="text-muted-foreground ml-2">from {{ region().city }}</span>
            </p>
          </iv-card-content>
        </iv-card>
      </div>
    </section>
  `,
})
export class Features02 {
  protected readonly secrets = secrets
  protected readonly regions = regions
  protected readonly hook = hook

  protected readonly shown = signal<ReadonlySet<string>>(new Set())
  private readonly picked = signal(regions[0].id)
  protected readonly region = computed(() => regions.find((r) => r.id === this.picked()) ?? regions[0])

  protected reveal(name: string): void {
    this.shown.update((all) => {
      const next = new Set(all)
      if (!next.delete(name)) next.add(name)
      return next
    })
  }

  protected pick(value: unknown): void {
    if (typeof value === 'string' && value) this.picked.set(value)
  }
}

import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IvCopyButton } from '@inlaylab/ivorie/copy-button'
import { IV_TABS_IMPORTS } from '@inlaylab/ivorie/tabs'
import { IV_TIMELINE_IMPORTS } from '@inlaylab/ivorie/timeline'
import { IvTraceWaterfall } from '@inlaylab/ivorie/trace-waterfall'
import { builds, previews, spans } from './data'

export const meta = {
  title: 'Features 04',
  description: 'Features in tabs, each with real UI beside its text: preview URLs to copy, a rollback history and an agent trace.',
  category: 'features',
  tags: ['marketing', 'tabs', 'timeline', 'trace'],
}

/** Three features, one at a time. */
@Component({
  selector: 'app-features-04',
  imports: [IvButton, IV_CARD_IMPORTS, IvCopyButton, IV_TABS_IMPORTS, IV_TIMELINE_IMPORTS, IvTraceWaterfall],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <section class="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-16 md:px-6 @4xl:py-24">
      <h2 class="cn-font-heading max-w-2xl text-3xl font-semibold tracking-tight text-balance @3xl:text-4xl">From pull request to production</h2>
      <iv-tabs defaultValue="previews" class="gap-6">
        <iv-tabs-list class="h-11" aria-label="Feature">
          <iv-tabs-trigger value="previews" class="px-3">Previews</iv-tabs-trigger>
          <iv-tabs-trigger value="rollbacks" class="px-3">Rollbacks</iv-tabs-trigger>
          <iv-tabs-trigger value="traces" class="px-3">Traces</iv-tabs-trigger>
        </iv-tabs-list>

        <iv-tabs-content value="previews" [class]="panel">
          <div class="flex flex-col gap-3">
            <h3 class="text-xl font-semibold">Review a running app, not a diff</h3>
            <p class="text-muted-foreground">Each pull request gets a URL with its own data. Send it to a reviewer before you merge.</p>
          </div>
          <iv-card>
            <iv-card-content>
              <ul class="divide-y">
                @for (p of previews; track p.pr) {
                  <li class="flex items-center gap-3 py-2">
                    <span class="min-w-0 flex-1">
                      <span class="block font-medium">{{ p.title }}</span>
                      <span class="text-muted-foreground block font-mono text-xs wrap-anywhere">{{ p.url }}</span>
                    </span>
                    <button ivCopyButton class="size-11" [label]="'Copy the URL of pull request ' + p.pr" [value]="p.url"></button>
                  </li>
                }
              </ul>
            </iv-card-content>
          </iv-card>
        </iv-tabs-content>

        <iv-tabs-content value="rollbacks" [class]="panel">
          <div class="flex flex-col gap-3">
            <h3 class="text-xl font-semibold">Go back without a rebuild</h3>
            <p class="text-muted-foreground">Old builds are kept, so a rollback is a traffic switch.</p>
            <p class="font-medium" role="status" data-testid="live-build">Build {{ live() }} is live.</p>
          </div>
          <iv-card>
            <iv-card-content>
              <ol ivTimeline>
                @for (b of builds; track b.build) {
                  <li ivTimelineItem>
                    <span ivTimelineMarker></span>
                    <span ivTimelineTime>{{ b.when }}</span>
                    <p ivTimelineTitle>{{ b.commit }}</p>
                    <p ivTimelineDescription>Build {{ b.build }} by {{ b.author }}</p>
                    <button ivButton variant="outline" class="mt-2 h-11" [attr.aria-disabled]="live() === b.build" (click)="live.set(b.build)">
                      {{ live() === b.build ? 'Live now' : 'Roll back to ' + b.build }}
                    </button>
                  </li>
                }
              </ol>
            </iv-card-content>
          </iv-card>
        </iv-tabs-content>

        <iv-tabs-content value="traces" [class]="panel">
          <div class="flex flex-col gap-3">
            <h3 class="text-xl font-semibold">Know what an agent did</h3>
            <p class="text-muted-foreground">Every step of a run on one time axis, with tokens and cost. Use the arrow keys to open and close steps.</p>
          </div>
          <iv-card class="min-w-0">
            <iv-card-content>
              <iv-trace-waterfall label="Release watcher run" [spans]="spans" />
            </iv-card-content>
          </iv-card>
        </iv-tabs-content>
      </iv-tabs>
    </section>
  `,
})
export class Features04 {
  protected readonly previews = previews
  protected readonly builds = builds
  protected readonly spans = spans
  protected readonly live = signal(builds[0].build)
  protected readonly panel = 'grid grid-cols-1 items-start gap-6 @4xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]'
}

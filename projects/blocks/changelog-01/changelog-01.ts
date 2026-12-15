import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_TIMELINE_IMPORTS } from '@inlaylab/ivorie/timeline'
import { IvHeading } from '@inlaylab/ivorie/typography'
import { ReleaseEntry } from './components/release-entry'
import { PAGE, releases, type ChangeType } from './data'

export const meta = {
  title: 'Changelog 01',
  description: 'Releases on a timeline, with a filter by kind of change and a button for older releases.',
  category: 'changelog',
  tags: ['releases', 'timeline', 'filter'],
}

/** The changelog. Replace the data with your releases. */
@Component({
  selector: 'app-changelog-01',
  imports: [IvButton, IV_TIMELINE_IMPORTS, IvHeading, ReleaseEntry],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-10 md:py-14' },
  template: `
    <div class="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 md:px-6">
      <header class="flex flex-col gap-4">
        <div class="flex flex-col gap-2">
          <h1 ivHeading>Changelog</h1>
          <p class="text-muted-foreground max-w-prose">Every change to the Acme platform, newest first.</p>
        </div>
        <div role="group" aria-label="Kind of change" class="flex flex-wrap gap-1">
          @for (t of types; track t) {
            <button ivButton class="min-h-11" [variant]="type() === t ? 'secondary' : 'ghost'" [attr.aria-pressed]="type() === t" (click)="type.set(t)">{{ t }}</button>
          }
        </div>
      </header>
      <p class="sr-only" role="status">{{ matches().length }} releases shown for {{ type() }}</p>
      <ol ivTimeline class="max-w-3xl">
        @for (r of shown(); track r.version) {
          <li ivTimelineItem><app-changelog-01-release [release]="r" /></li>
        }
      </ol>
      @if (matches().length > shown().length) {
        <button ivButton variant="outline" class="min-h-11 self-start" (click)="all.set(true)">Show older releases</button>
      }
    </div>
  `,
})
export class Changelog01 {
  protected readonly types: ('All' | ChangeType)[] = ['All', 'Added', 'Changed', 'Fixed']
  protected readonly type = signal<'All' | ChangeType>('All')
  protected readonly all = signal(false)
  protected readonly matches = computed(() => {
    const type = this.type()
    if (type === 'All') return releases
    return releases.map((r) => ({ ...r, changes: r.changes.filter((c) => c.type === type) })).filter((r) => r.changes.length)
  })
  protected readonly shown = computed(() => (this.all() ? this.matches() : this.matches().slice(0, PAGE)))
}

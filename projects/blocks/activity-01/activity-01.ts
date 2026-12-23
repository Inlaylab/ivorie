import { DatePipe } from '@angular/common'
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IconName, IvIcon } from '@inlaylab/ivorie/icon'
import { IV_TIMELINE_IMPORTS } from '@inlaylab/ivorie/timeline'
import { IV_TOGGLE_GROUP_IMPORTS } from '@inlaylab/ivorie/toggle-group'
import { Activity, Kind, activity } from './data'

export const meta = {
  title: 'Activity 01',
  description: 'An activity feed on a timeline, grouped by day, with a filter by kind.',
  category: 'activity',
  tags: ['timeline', 'feed', 'audit'],
}

const ICON: Record<Kind, IconName> = { deploy: 'upload', agent: 'circle-check', key: 'eye', member: 'plus' }

/** The activity feed. Replace the data with your audit log. */
@Component({
  selector: 'app-activity-01',
  imports: [DatePipe, IvIcon, IV_TIMELINE_IMPORTS, IV_TOGGLE_GROUP_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-2xl flex-col gap-6">
      <header class="flex flex-col gap-3">
        <div>
          <h1 class="text-xl font-semibold">Activity</h1>
          <p class="text-muted-foreground text-sm" aria-live="polite">{{ count() }} of {{ total }} events in the Acme workspace.</p>
        </div>
        <iv-toggle-group
          type="multiple"
          variant="outline"
          class="w-full flex-wrap"
          aria-label="Show kinds"
          [value]="picked()"
          (valueChange)="picked.set($any($event))"
        >
          <!-- Written out: iv-toggle-group needs each item's value before the first binding, so no @for. -->
          <button ivToggleGroupItem value="deploy" class="pointer-coarse:min-h-11">Deploys</button>
          <button ivToggleGroupItem value="agent" class="pointer-coarse:min-h-11">Agents</button>
          <button ivToggleGroupItem value="key" class="pointer-coarse:min-h-11">API keys</button>
          <button ivToggleGroupItem value="member" class="pointer-coarse:min-h-11">Members</button>
        </iv-toggle-group>
      </header>
      @for (group of days(); track group.day) {
        <section class="flex flex-col gap-4" [attr.aria-labelledby]="'activity-01-' + group.day">
          <h2 class="text-sm font-medium" [id]="'activity-01-' + group.day">{{ group.day | date: 'EEEE, MMMM d' }}</h2>
          <ol ivTimeline>
            @for (item of group.items; track item.id) {
              <li ivTimelineItem>
                <span ivTimelineMarker><svg [ivIcon]="icon[item.kind]"></svg></span>
                <time ivTimelineTime [attr.datetime]="item.at">{{ item.at | date: 'HH:mm' }}</time>
                <p ivTimelineTitle>{{ item.title }}</p>
                <p ivTimelineDescription>{{ item.detail }}</p>
              </li>
            }
          </ol>
        </section>
      } @empty {
        <p class="text-muted-foreground rounded-lg border border-dashed p-8 text-center text-sm">No events of these kinds.</p>
      }
    </div>
  `,
})
export class Activity01 {
  protected readonly icon = ICON
  protected readonly total = activity.length
  /** The pressed kinds. None pressed shows everything. */
  protected readonly picked = signal<string[]>([])

  private readonly shown = computed(() => (this.picked().length ? activity.filter((a) => this.picked().includes(a.kind)) : activity))
  protected readonly count = computed(() => this.shown().length)
  protected readonly days = computed(() => {
    const days = new Map<string, Activity[]>()
    for (const item of this.shown()) {
      const day = item.at.slice(0, 10)
      days.set(day, [...(days.get(day) ?? []), item])
    }
    return [...days].map(([day, items]) => ({ day, items }))
  })
}

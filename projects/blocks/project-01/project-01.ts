import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvCopyButton } from '@inlaylab/ivorie/copy-button'
import { IV_DESCRIPTION_LIST_IMPORTS } from '@inlaylab/ivorie/description-list'
import { IvInput, IvLabel } from '@inlaylab/ivorie/input'
import { IvStatus } from '@inlaylab/ivorie/status'
import { IV_TABS_IMPORTS } from '@inlaylab/ivorie/tabs'
import { IV_TIMELINE_IMPORTS } from '@inlaylab/ivorie/timeline'
import { events, project } from './data'

export const meta = {
  title: 'Project 01',
  description: 'A project detail page: tabs for a description list of facts, a timeline of activity, and a small settings form.',
  category: 'detail',
  tags: ['project', 'description-list', 'timeline', 'tabs'],
}

/** The project page. Replace the data with your project's. */
@Component({
  selector: 'app-project-01',
  imports: [IvButton, IvCopyButton, IV_DESCRIPTION_LIST_IMPORTS, IvInput, IvLabel, IvStatus, IV_TABS_IMPORTS, IV_TIMELINE_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container/main block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-3xl flex-col gap-4">
      <header class="flex flex-wrap items-center justify-between gap-4">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-3">
            <h1 class="text-xl font-semibold break-all">{{ project.name }}</h1>
            <iv-status class="text-sm" [status]="queued() ? 'busy' : 'ok'" [statusLabel]="queued() ? 'in progress' : 'healthy'">{{ queued() ? 'Deploying' : 'Live' }}</iv-status>
          </div>
          <p class="text-muted-foreground text-sm">{{ project.description }}</p>
        </div>
        <button ivButton class="min-h-11 aria-disabled:opacity-50 @lg/main:min-h-0" data-redeploy [attr.aria-disabled]="queued()" (click)="queued.set(true)">Redeploy</button>
      </header>
      <iv-tabs defaultValue="overview" class="gap-4">
        <iv-tabs-list aria-label="Project sections">
          <iv-tabs-trigger value="overview">Overview</iv-tabs-trigger>
          <iv-tabs-trigger value="activity">Activity</iv-tabs-trigger>
          <iv-tabs-trigger value="settings">Settings</iv-tabs-trigger>
        </iv-tabs-list>

        <iv-tabs-content value="overview">
          <h2 class="mb-3 text-base font-medium">Details</h2>
          <dl ivDescriptionList>
            <div ivDescriptionItem>
              <dt ivDescriptionTerm>Domain</dt>
              <dd ivDescriptionDetails class="flex items-center gap-2">
                <span class="min-w-0 break-all">{{ project.domain }}</span>
                <button ivCopyButton [value]="project.domain" label="Copy domain"></button>
              </dd>
            </div>
            <div ivDescriptionItem>
              <dt ivDescriptionTerm>Repository</dt>
              <dd ivDescriptionDetails class="break-all">{{ project.repository }}</dd>
            </div>
            <div ivDescriptionItem>
              <dt ivDescriptionTerm>Production branch</dt>
              <dd ivDescriptionDetails class="break-all" data-testid="branch">{{ branch() }}</dd>
            </div>
            <div ivDescriptionItem>
              <dt ivDescriptionTerm>Region</dt>
              <dd ivDescriptionDetails>{{ project.region }}</dd>
            </div>
            <div ivDescriptionItem>
              <dt ivDescriptionTerm>Runtime</dt>
              <dd ivDescriptionDetails>{{ project.runtime }}</dd>
            </div>
            <div ivDescriptionItem>
              <dt ivDescriptionTerm>Owner</dt>
              <dd ivDescriptionDetails>{{ project.owner }}</dd>
            </div>
          </dl>
        </iv-tabs-content>

        <iv-tabs-content value="activity">
          <h2 class="mb-3 text-base font-medium">Activity</h2>
          <ol ivTimeline>
            @for (e of history(); track e.title) {
              <li ivTimelineItem>
                <time ivTimelineTime [attr.datetime]="e.datetime || null">{{ e.time }}</time>
                <p ivTimelineTitle>{{ e.title }}</p>
                <p ivTimelineDescription>{{ e.text }}</p>
              </li>
            }
          </ol>
        </iv-tabs-content>

        <iv-tabs-content value="settings">
          <h2 class="mb-3 text-base font-medium">Settings</h2>
          <form class="flex max-w-sm flex-col items-start gap-2" (submit)="$event.preventDefault(); save(input.value)">
            <label ivLabel for="project-01-branch">Production branch</label>
            <input #input ivInput id="project-01-branch" autocomplete="off" aria-describedby="project-01-note" [value]="branch()" />
            <p id="project-01-note" role="status" class="text-muted-foreground min-h-5 text-sm">{{ note() }}</p>
            <button ivButton type="submit" variant="outline">Save branch</button>
          </form>
        </iv-tabs-content>
      </iv-tabs>
    </div>
  `,
})
export class Project01 {
  protected readonly project = project
  protected readonly queued = signal(false)
  protected readonly branch = signal(project.branch)
  protected readonly note = signal('')
  protected readonly history = computed(() =>
    this.queued()
      ? [{ datetime: '', time: 'Just now', title: `Deploy #${project.lastDeploy + 1} queued`, text: `Building from ${this.branch()}.` }, ...events]
      : events,
  )

  /** Save to your server here. */
  protected save(value: string): void {
    const branch = value.trim()
    if (!branch) return this.note.set('Enter a branch name.')
    this.branch.set(branch)
    this.note.set(`Saved. The next deploy builds from ${branch}.`)
  }
}

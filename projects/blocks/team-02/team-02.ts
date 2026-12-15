import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IV_AVATAR_IMPORTS } from '@inlaylab/ivorie/avatar'
import { IvBadge } from '@inlaylab/ivorie/badge'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IvStatus } from '@inlaylab/ivorie/status'
import { IvHeading } from '@inlaylab/ivorie/typography'
import { OpenRoles } from './components/open-roles'
import { people } from './data'

export const meta = {
  title: 'Team 02',
  description: 'A who to ask directory: search by topic, see who is on call, and open the roles the team is hiring for.',
  category: 'team',
  tags: ['directory', 'search', 'hiring'],
}

/** The directory page. */
@Component({
  selector: 'app-team-02',
  imports: [IV_AVATAR_IMPORTS, IvBadge, IV_INPUT_IMPORTS, IvStatus, IvHeading, OpenRoles],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-10 md:py-14' },
  template: `
    <div class="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 md:px-6">
      <header class="flex flex-col gap-4">
        <div class="flex flex-col gap-2">
          <h1 ivHeading>Who to ask</h1>
          <p class="text-muted-foreground max-w-prose">Search a topic to find the person who owns it.</p>
        </div>
        <input ivInput id="team-02-search" type="search" class="min-h-11 max-w-sm" aria-label="Search by topic, name or role" placeholder="Billing, builds, security" [value]="query()" (input)="query.set($any($event.target).value)" />
      </header>
      <p class="sr-only" role="status">{{ shown().length }} people found</p>
      @if (shown().length) {
        <ul class="divide-y border-y">
          @for (p of shown(); track p.email) {
            <li class="grid grid-cols-1 gap-3 py-4 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)] @2xl:items-center" data-testid="person">
              <div class="flex items-center gap-3">
                <iv-avatar aria-hidden="true"><iv-avatar-fallback>{{ p.initials }}</iv-avatar-fallback></iv-avatar>
                <div>
                  <h2 class="font-medium">{{ p.name }}</h2>
                  <p class="text-muted-foreground text-sm">{{ p.role }}</p>
                </div>
              </div>
              <ul class="flex flex-wrap gap-2" [attr.aria-label]="p.name + ' owns'">
                @for (o of p.owns; track o) {
                  <li><iv-badge variant="secondary">{{ o }}</iv-badge></li>
                }
              </ul>
              <div class="flex flex-col items-start text-sm @2xl:items-end">
                @if (p.onCall) {
                  <iv-status statusLabel="available now">On call this week</iv-status>
                }
                <span class="text-muted-foreground">{{ p.zone }}</span>
                <a class="inline-flex min-h-11 items-center underline underline-offset-4" [href]="'mailto:' + p.email">{{ p.email }}</a>
              </div>
            </li>
          }
        </ul>
      } @else {
        <p class="text-muted-foreground border-y py-8 text-center text-sm">Nobody owns "{{ query() }}" yet. Write to support&#64;acme.example.</p>
      }
      <app-team-02-roles />
    </div>
  `,
})
export class Team02 {
  protected readonly query = signal('')
  protected readonly shown = computed(() => {
    const words = this.query().trim().toLowerCase()
    return people.filter((p) => `${p.name} ${p.role} ${p.owns.join(' ')}`.toLowerCase().includes(words))
  })
}

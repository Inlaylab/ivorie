import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvHeading } from '@inlaylab/ivorie/typography'
import { MemberCard } from './components/member-card'
import { members, type Area } from './data'

export const meta = {
  title: 'Team 01',
  description: 'A card per person with initials, role and a copyable email, filtered by area of work.',
  category: 'team',
  tags: ['people', 'about', 'filter'],
}

/** The team page. */
@Component({
  selector: 'app-team-01',
  imports: [IvButton, IvHeading, MemberCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-10 md:py-14' },
  template: `
    <div class="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 md:px-6">
      <header class="flex flex-col gap-4">
        <div class="flex flex-col gap-2">
          <h1 ivHeading>The team</h1>
          <p class="text-muted-foreground max-w-prose">Four people build and run Acme. Write to any of us.</p>
        </div>
        <div role="group" aria-label="Area" class="flex flex-wrap gap-1">
          @for (a of areas; track a) {
            <button ivButton class="min-h-11" [variant]="area() === a ? 'secondary' : 'ghost'" [attr.aria-pressed]="area() === a" (click)="area.set(a)">{{ a }}</button>
          }
        </div>
      </header>
      <p class="sr-only" role="status">{{ shown().length }} people shown</p>
      <div class="grid grid-cols-1 gap-4 @xl:grid-cols-2 @5xl:grid-cols-4">
        @for (m of shown(); track m.email) {
          <app-team-01-member [member]="m" />
        }
      </div>
    </div>
  `,
})
export class Team01 {
  protected readonly areas: ('Everyone' | Area)[] = ['Everyone', 'Product', 'Platform', 'Agents']
  protected readonly area = signal<'Everyone' | Area>('Everyone')
  protected readonly shown = computed(() => members.filter((m) => this.area() === 'Everyone' || m.area === this.area()))
}

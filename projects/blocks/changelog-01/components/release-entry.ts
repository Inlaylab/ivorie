import { ChangeDetectionStrategy, Component, input } from '@angular/core'
import { IvBadge } from '@inlaylab/ivorie/badge'
import type { Release } from '../data'

/** One release: version, title and its changes. */
@Component({
  selector: 'app-changelog-01-release',
  imports: [IvBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <article class="flex flex-col gap-3">
      <header class="flex flex-col gap-1">
        <div class="flex flex-wrap items-center gap-3 text-sm">
          <iv-badge variant="outline" class="font-mono">{{ release().version }}</iv-badge>
          <time class="text-muted-foreground" [attr.datetime]="release().date">{{ release().dateLabel }}</time>
        </div>
        <h2 class="font-heading text-xl font-semibold">{{ release().title }}</h2>
      </header>
      <ul class="flex flex-col gap-2">
        @for (c of release().changes; track c.text) {
          <li class="flex flex-col items-start gap-1 @lg:flex-row @lg:gap-3" data-testid="change">
            <iv-badge class="@lg:w-20" [variant]="c.type === 'Added' ? 'default' : 'secondary'">{{ c.type }}</iv-badge>
            <span class="text-sm">{{ c.text }}</span>
          </li>
        }
      </ul>
    </article>
  `,
})
export class ReleaseEntry {
  readonly release = input.required<Release>()
}

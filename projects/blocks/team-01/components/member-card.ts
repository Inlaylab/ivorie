import { ChangeDetectionStrategy, Component, input } from '@angular/core'
import { IV_AVATAR_IMPORTS } from '@inlaylab/ivorie/avatar'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IvCopyButton } from '@inlaylab/ivorie/copy-button'
import type { Member } from '../data'

/** One person, with initials in place of a photo. */
@Component({
  selector: 'app-team-01-member',
  imports: [IV_AVATAR_IMPORTS, IV_CARD_IMPORTS, IvCopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <article class="h-full">
      <iv-card class="h-full">
        <iv-card-header class="gap-3">
          <iv-avatar size="lg" aria-hidden="true"><iv-avatar-fallback>{{ member().initials }}</iv-avatar-fallback></iv-avatar>
          <div>
            <h2 class="font-heading font-semibold">{{ member().name }}</h2>
            <p class="text-muted-foreground text-sm">{{ member().role }}</p>
          </div>
        </iv-card-header>
        <iv-card-content class="flex flex-1 flex-col gap-3 text-sm">
          <p>{{ member().bio }}</p>
          <div class="mt-auto flex items-center gap-1">
            <a class="inline-flex min-h-11 min-w-0 items-center truncate underline underline-offset-4" [href]="'mailto:' + member().email">{{ member().email }}</a>
            <button ivCopyButton class="ml-auto size-11" [label]="'Copy email of ' + member().name" copiedLabel="Email copied" [value]="member().email"></button>
          </div>
        </iv-card-content>
      </iv-card>
    </article>
  `,
})
export class MemberCard {
  readonly member = input.required<Member>()
}

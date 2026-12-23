import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IV_AVATAR_IMPORTS } from '@inlaylab/ivorie/avatar'
import { IvBadge } from '@inlaylab/ivorie/badge'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import type { Post } from '../data'

/** One post. The title link covers the whole card. */
@Component({
  selector: 'app-blog-list-01-post',
  imports: [IV_AVATAR_IMPORTS, IvBadge, IV_CARD_IMPORTS, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="h-full">
      <iv-card class="focus-within:ring-ring/50 relative h-full focus-within:ring-3">
        <iv-card-header class="gap-3">
          <iv-badge variant="secondary">{{ post().category }}</iv-badge>
          <h2 class="font-heading font-semibold text-balance" [class]="featured() ? 'text-2xl' : 'text-lg'">
            <a class="outline-none after:absolute after:inset-0 hover:underline" routerLink=".">{{ post().title }}</a>
          </h2>
          <p class="text-muted-foreground text-sm">{{ post().summary }}</p>
        </iv-card-header>
        <iv-card-content class="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span class="flex items-center gap-2">
            <iv-avatar size="sm" aria-hidden="true"><iv-avatar-fallback>{{ post().initials }}</iv-avatar-fallback></iv-avatar>
            {{ post().author }}
          </span>
          <time class="text-muted-foreground" [attr.datetime]="post().date">{{ post().dateLabel }}</time>
          <span class="text-muted-foreground ml-auto">{{ post().minutes }} min read</span>
        </iv-card-content>
      </iv-card>
    </article>
  `,
})
export class PostCard {
  readonly post = input.required<Post>()
  readonly featured = input(false, { transform: booleanAttribute })
}

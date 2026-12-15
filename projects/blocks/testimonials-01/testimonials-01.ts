import { ChangeDetectionStrategy, Component } from '@angular/core'
import { IV_AVATAR_IMPORTS } from '@inlaylab/ivorie/avatar'
import { quotes } from './data'

export const meta = {
  title: 'Testimonials 01',
  description: 'Short quotes in two columns, each with initials, a name and a role.',
  category: 'testimonials',
  tags: ['marketing', 'quotes'],
}

/** A grid of quotes. Replace `quotes` with real ones. */
@Component({
  selector: 'app-testimonials-01',
  imports: [IV_AVATAR_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-12 md:py-16' },
  template: `
    <div class="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
      <header class="flex flex-col gap-2">
        <h2 class="cn-font-heading text-2xl font-semibold tracking-tight @2xl:text-3xl">From teams that deploy on Acme</h2>
        <p class="text-muted-foreground text-sm">Sample quotes from made-up people.</p>
      </header>
      <div class="grid grid-cols-1 gap-x-10 gap-y-8 @2xl:grid-cols-2">
        @for (q of quotes; track q.name) {
          <figure class="flex flex-col justify-between gap-4 border-t pt-5">
            <blockquote class="text-lg text-pretty">{{ q.text }}</blockquote>
            <figcaption class="flex items-center gap-3">
              <iv-avatar aria-hidden="true"><iv-avatar-fallback>{{ q.initials }}</iv-avatar-fallback></iv-avatar>
              <span class="text-sm">
                <span class="block font-medium">{{ q.name }}</span>
                <span class="text-muted-foreground block">{{ q.role }}</span>
              </span>
            </figcaption>
          </figure>
        }
      </div>
    </div>
  `,
})
export class Testimonials01 {
  protected readonly quotes = quotes
}

import { ChangeDetectionStrategy, Component } from '@angular/core'
import { IV_AVATAR_IMPORTS } from '@inlaylab/ivorie/avatar'
import { IV_DESCRIPTION_LIST_IMPORTS } from '@inlaylab/ivorie/description-list'
import { IV_TABS_IMPORTS } from '@inlaylab/ivorie/tabs'
import { stories } from './data'

export const meta = {
  title: 'Testimonials 02',
  description: 'One large quote at a time with two facts. Pick a person to read theirs.',
  category: 'testimonials',
  tags: ['marketing', 'quotes', 'tabs'],
}

/** One story at a time. Replace `stories` with real ones. */
@Component({
  selector: 'app-testimonials-02',
  imports: [IV_AVATAR_IMPORTS, IV_DESCRIPTION_LIST_IMPORTS, IV_TABS_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-12 md:py-16' },
  template: `
    <div class="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
      <header class="flex flex-col gap-2">
        <h2 class="cn-font-heading text-2xl font-semibold tracking-tight @2xl:text-3xl">What changed for one team</h2>
        <p class="text-muted-foreground text-sm">Sample quotes from made-up people.</p>
      </header>
      <iv-tabs [defaultValue]="stories[0].id" class="gap-8">
        <iv-tabs-list aria-label="Person" class="grid h-auto! w-full grid-cols-2 @2xl:grid-cols-4">
          @for (s of stories; track s.id) {
            <iv-tabs-trigger [value]="s.id" class="h-auto min-h-12 justify-start gap-2 px-3">
              <iv-avatar size="sm" aria-hidden="true"><iv-avatar-fallback>{{ s.initials }}</iv-avatar-fallback></iv-avatar>
              {{ s.name }}
            </iv-tabs-trigger>
          }
        </iv-tabs-list>
        @for (s of stories; track s.id) {
          <iv-tabs-content [value]="s.id">
            <div class="grid grid-cols-1 gap-8 @3xl:grid-cols-[2fr_1fr]">
              <figure class="flex flex-col gap-4">
                <blockquote class="text-xl text-pretty @2xl:text-2xl">{{ s.quote }}</blockquote>
                <figcaption class="text-muted-foreground text-sm">{{ s.name }}, {{ s.role }}</figcaption>
              </figure>
              <dl ivDescriptionList orientation="vertical" class="content-start gap-4">
                @for (f of s.facts; track f.label) {
                  <div ivDescriptionItem class="border-l pl-4">
                    <dt ivDescriptionTerm>{{ f.label }}</dt>
                    <dd ivDescriptionDetails class="text-2xl font-semibold tabular-nums">{{ f.value }}</dd>
                  </div>
                }
              </dl>
            </div>
          </iv-tabs-content>
        }
      </iv-tabs>
    </div>
  `,
})
export class Testimonials02 {
  protected readonly stories = stories
}

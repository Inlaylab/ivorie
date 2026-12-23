import { ChangeDetectionStrategy, Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IvButton } from '@inlaylab/ivorie/button'
import { features } from './data'

export const meta = {
  title: 'Features 03',
  description: 'A plain feature list: the section heading in one column, six features with a short text beside it.',
  category: 'features',
  tags: ['marketing', 'list'],
}

/** The feature list. */
@Component({
  selector: 'app-features-03',
  imports: [IvButton, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <section class="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 py-16 md:px-6 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @4xl:py-24">
      <div class="flex flex-col items-start gap-4">
        <h2 class="cn-font-heading text-3xl font-semibold tracking-tight text-balance @3xl:text-4xl">The rest of the platform</h2>
        <p class="text-muted-foreground text-lg">Included in every plan.</p>
        <a ivButton variant="outline" class="h-11 px-5" routerLink="." fragment="docs">Read the docs</a>
      </div>
      <ul class="grid grid-cols-1 gap-x-8 gap-y-8 @2xl:grid-cols-2">
        @for (f of features; track f.title) {
          <li class="flex flex-col gap-2 border-t pt-4">
            <h3 class="font-medium">{{ f.title }}</h3>
            <p class="text-muted-foreground">{{ f.text }}</p>
          </li>
        }
      </ul>
    </section>
  `,
})
export class Features03 {
  protected readonly features = features
}

import { ChangeDetectionStrategy, Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IvPattern } from '@inlaylab/ivorie/pattern'
import { included } from './data'

export const meta = {
  title: 'CTA 02',
  description: 'A boxed trial offer on a grid background: two links beside a list of what the trial includes.',
  category: 'cta',
  tags: ['marketing', 'trial', 'pattern'],
}

/** The trial offer. Point the links at your trial and booking pages. */
@Component({
  selector: 'app-cta-02',
  imports: [IvButton, IvIcon, IvPattern, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-12 md:py-16' },
  template: `
    <div class="mx-auto max-w-6xl px-4 md:px-6">
      <div class="relative isolate grid grid-cols-1 gap-8 overflow-hidden rounded-xl border p-6 @3xl:grid-cols-2 @3xl:p-10">
        <iv-pattern variant="grid" fade />
        <div class="flex flex-col items-start gap-4">
          <h2 class="cn-font-heading text-2xl font-semibold tracking-tight text-balance @2xl:text-3xl">Try Pro on a real project</h2>
          <p class="text-muted-foreground max-w-prose">Move one service over and compare. If you want help, book 30 minutes with an engineer.</p>
          <div class="flex flex-wrap gap-3">
            <a ivButton size="lg" class="min-h-11" routerLink=".">Start the trial</a>
            <a ivButton size="lg" variant="outline" class="min-h-11" routerLink=".">Book a call</a>
          </div>
        </div>
        <ul class="bg-card flex flex-col gap-3 self-center rounded-lg border p-5">
          @for (item of included; track item) {
            <li class="flex items-start gap-3 text-sm">
              <svg ivIcon="check" aria-hidden="true" class="mt-0.5 size-4 shrink-0"></svg>
              {{ item }}
            </li>
          }
        </ul>
      </div>
    </div>
  `,
})
export class Cta02 {
  protected readonly included = included
}

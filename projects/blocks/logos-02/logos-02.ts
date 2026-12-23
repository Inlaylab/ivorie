import { ChangeDetectionStrategy, Component } from '@angular/core'
import { IvMarquee } from '@inlaylab/ivorie/marquee'
import { companies } from './data'

export const meta = {
  title: 'Logos 02',
  description: 'Customer wordmarks in a marquee that stops on hover, off screen, under reduced motion and with its pause button.',
  category: 'logos',
  tags: ['marketing', 'customers', 'marquee'],
}

/** The scrolling customer row. */
@Component({
  selector: 'app-logos-02',
  imports: [IvMarquee],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <section class="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-12 md:px-6 @4xl:py-16">
      <h2 class="text-muted-foreground text-base">Teams that deploy on Acme</h2>
      <iv-marquee class="pb-11" duration="40" aria-label="Companies on Acme" pauseLabel="Pause the company names">
        <ng-template>
          @for (c of companies; track c.name) {
            <span class="flex shrink-0 items-center gap-2 text-xl font-semibold tracking-tight whitespace-nowrap">
              <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="currentColor" aria-hidden="true"><path [attr.d]="c.mark" /></svg>
              {{ c.name }}
            </span>
          }
        </ng-template>
      </iv-marquee>
    </section>
  `,
})
export class Logos02 {
  protected readonly companies = companies
}

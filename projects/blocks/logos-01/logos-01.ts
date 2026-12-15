import { ChangeDetectionStrategy, Component } from '@angular/core'
import { companies } from './data'

export const meta = {
  title: 'Logos 01',
  description: 'A still row of customer wordmarks under one line of text, in two, three or six columns.',
  category: 'logos',
  tags: ['marketing', 'customers'],
}

/** The customer row. */
@Component({
  selector: 'app-logos-01',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <section class="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 md:px-6 @4xl:py-16">
      <h2 class="text-muted-foreground text-base">Teams that deploy on Acme</h2>
      <ul class="grid grid-cols-2 gap-x-4 gap-y-6 @xl:grid-cols-3 @4xl:grid-cols-6">
        @for (c of companies; track c.name) {
          <li class="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="currentColor" aria-hidden="true"><path [attr.d]="c.mark" /></svg>
            {{ c.name }}
          </li>
        }
      </ul>
    </section>
  `,
})
export class Logos01 {
  protected readonly companies = companies
}

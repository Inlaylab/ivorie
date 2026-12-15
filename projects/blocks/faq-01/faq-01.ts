import { ChangeDetectionStrategy, Component } from '@angular/core'
import { IV_ACCORDION_IMPORTS } from '@inlaylab/ivorie/accordion'
import { questions } from './data'

export const meta = {
  title: 'FAQ 01',
  description: 'Common questions in an accordion beside the heading, with a support address.',
  category: 'faq',
  tags: ['marketing', 'accordion', 'support'],
}

/** The questions. Replace `questions` with your own. */
@Component({
  selector: 'app-faq-01',
  imports: [IV_ACCORDION_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-12 md:py-16' },
  template: `
    <div class="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 md:px-6 @3xl:grid-cols-[1fr_1.6fr] @3xl:gap-12">
      <header class="flex flex-col gap-2">
        <h2 class="cn-font-heading text-2xl font-semibold tracking-tight @2xl:text-3xl">Questions people ask first</h2>
        <p class="text-muted-foreground max-w-prose">
          Not here? Write to <a class="text-foreground underline underline-offset-4" href="mailto:support@acme.example">support&#64;acme.example</a>.
        </p>
      </header>
      <iv-accordion>
        @for (q of questions; track q.id) {
          <iv-accordion-item [value]="q.id">
            <iv-accordion-trigger class="min-h-11 text-left">{{ q.question }}</iv-accordion-trigger>
            <iv-accordion-content><p>{{ q.answer }}</p></iv-accordion-content>
          </iv-accordion-item>
        }
      </iv-accordion>
    </div>
  `,
})
export class Faq01 {
  protected readonly questions = questions
}

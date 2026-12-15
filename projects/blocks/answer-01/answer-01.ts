import { ChangeDetectionStrategy, Component } from '@angular/core'
import { IV_SOURCES_IMPORTS } from '@inlaylab/ivorie/sources'
import { answer, question, sources } from './data'

export const meta = {
  title: 'Answer 01',
  description: 'An answer to a question, with numbered citations and its list of sources.',
  category: 'ai',
  tags: ['answer', 'sources', 'citations', 'search'],
}

/** One answer with its sources. Fill `answer` and `sources` from your search API. */
@Component({
  selector: 'app-answer-01',
  imports: [IV_SOURCES_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full justify-center p-4 md:p-10' },
  template: `
    <article class="flex w-full max-w-2xl flex-col gap-4">
      <h1 class="text-xl font-semibold tracking-tight">{{ question }}</h1>
      @for (paragraph of answer; track paragraph.text) {
        <p class="text-sm leading-relaxed">{{ paragraph.text }}<iv-citation [source]="sources[paragraph.source]" [index]="paragraph.source + 1" /></p>
      }
      <iv-sources [sources]="sources" />
    </article>
  `,
})
export class Answer01 {
  protected readonly question = question
  protected readonly answer = answer
  protected readonly sources = sources
}

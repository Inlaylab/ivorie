import { ChangeDetectionStrategy, Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CODE_BLOCK_IMPORTS } from '@inlaylab/ivorie/code-block'
import { IV_TABS_IMPORTS } from '@inlaylab/ivorie/tabs'
import { samples } from './data'

export const meta = {
  title: 'Code 01',
  description: 'A code example section with a tab per language, each in a code block with its own copy button.',
  category: 'code',
  tags: ['marketing', 'code', 'sdk', 'copy'],
}

/** The code example. Add `provideIvHighlighter` in your app to color it. */
@Component({
  selector: 'app-code-01',
  imports: [IvButton, IV_CODE_BLOCK_IMPORTS, IV_TABS_IMPORTS, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <section class="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-10 px-4 py-16 md:px-6 @4xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @4xl:py-24">
      <div class="flex flex-col items-start gap-4">
        <h2 class="cn-font-heading text-3xl font-semibold tracking-tight text-balance @3xl:text-4xl">Deploy from your own code</h2>
        <p class="text-muted-foreground text-lg">Everything in the dashboard is also in the API. Make a token, pick a language and start a deploy.</p>
        <a ivButton variant="outline" class="h-11 px-5" routerLink="." fragment="api">API reference</a>
      </div>

      <iv-tabs defaultValue="typescript" class="min-w-0">
        <iv-tabs-list class="h-11 max-w-full" aria-label="Language">
          @for (s of samples; track s.id) {
            <iv-tabs-trigger [value]="s.id" class="px-3">{{ s.label }}</iv-tabs-trigger>
          }
        </iv-tabs-list>
        @for (s of samples; track s.id) {
          <iv-tabs-content [value]="s.id" class="min-w-0">
            <iv-code-block>
              <iv-code-block-header>
                <iv-code-block-title>{{ s.file }}</iv-code-block-title>
                <iv-code-block-actions>
                  <button ivCodeBlockCopyButton size="icon" class="size-11" [value]="s.code"></button>
                </iv-code-block-actions>
              </iv-code-block-header>
              <pre ivCodeBlockContent class="min-h-72" [attr.aria-label]="s.label + ' example'" [language]="s.id" [code]="s.code"></pre>
            </iv-code-block>
          </iv-tabs-content>
        }
      </iv-tabs>
    </section>
  `,
})
export class Code01 {
  protected readonly samples = samples
}

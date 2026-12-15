import { ChangeDetectionStrategy, Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CODE_BLOCK_IMPORTS } from '@inlaylab/ivorie/code-block'
import { IvCopyButton } from '@inlaylab/ivorie/copy-button'
import { IV_TABS_IMPORTS } from '@inlaylab/ivorie/tabs'
import { managers, session } from './data'

export const meta = {
  title: 'Hero 03',
  description: 'A hero for a command line tool: the install command per package manager with a copy button, and a deploy session.',
  category: 'hero',
  tags: ['marketing', 'landing', 'cli', 'copy'],
}

/** The install hero. Replace the commands and the session with your tool. */
@Component({
  selector: 'app-hero-03',
  imports: [IvButton, IV_CODE_BLOCK_IMPORTS, IvCopyButton, IV_TABS_IMPORTS, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <section class="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 py-16 md:px-6 @4xl:grid-cols-2 @4xl:py-24">
      <div class="flex min-w-0 flex-col items-start gap-6">
        <h1 class="cn-font-heading text-4xl font-semibold tracking-tight text-balance @3xl:text-5xl">Ship from your terminal</h1>
        <p class="text-muted-foreground max-w-prose text-lg">One command builds your service, runs the tests and gives you a URL. The dashboard shows the same deploy.</p>

        <iv-tabs defaultValue="npm" class="w-full">
          <iv-tabs-list class="h-11" aria-label="Package manager">
            @for (m of managers; track m.id) {
              <iv-tabs-trigger [value]="m.id" class="px-4">{{ m.id }}</iv-tabs-trigger>
            }
          </iv-tabs-list>
          @for (m of managers; track m.id) {
            <iv-tabs-content [value]="m.id">
              <div class="bg-muted flex items-center gap-2 rounded-lg border py-1 pr-1 pl-4">
                <code class="min-w-0 flex-1 font-mono text-sm wrap-anywhere">{{ m.command }}</code>
                <button ivCopyButton class="size-11" label="Copy install command" [value]="m.command"></button>
              </div>
            </iv-tabs-content>
          }
        </iv-tabs>

        <a ivButton variant="outline" class="h-11 px-5" routerLink="." fragment="docs">Read the CLI guide</a>
      </div>

      <iv-code-block class="min-w-0">
        <iv-code-block-header><iv-code-block-title>Terminal</iv-code-block-title></iv-code-block-header>
        <pre ivCodeBlockContent wrap language="shell" aria-label="A deploy session" [code]="session"></pre>
      </iv-code-block>
    </section>
  `,
})
export class Hero03 {
  protected readonly managers = managers
  protected readonly session = session
}

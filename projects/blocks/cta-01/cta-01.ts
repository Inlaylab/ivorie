import { ChangeDetectionStrategy, Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvCopyButton } from '@inlaylab/ivorie/copy-button'

export const meta = {
  title: 'CTA 01',
  description: 'A closing call to action: heading, two links and the install command to copy.',
  category: 'cta',
  tags: ['marketing', 'sign up', 'code'],
}

/** The closing section. Point the links at your sign-up and docs pages. */
@Component({
  selector: 'app-cta-01',
  imports: [IvButton, IvCopyButton, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-12 md:py-16' },
  template: `
    <div class="mx-auto max-w-6xl px-4 md:px-6">
      <div class="flex flex-col items-start gap-5 border-t pt-10">
        <h2 class="cn-font-heading max-w-2xl text-3xl font-semibold tracking-tight text-balance @2xl:text-4xl">Deploy your first service today</h2>
        <p class="text-muted-foreground max-w-prose">Hobby is free. Link a repository and the first build starts on your next push.</p>
        <div class="flex flex-wrap gap-3">
          <a ivButton size="lg" class="min-h-11" routerLink=".">Create an account</a>
          <a ivButton size="lg" variant="outline" class="min-h-11" routerLink=".">Read the docs</a>
        </div>
        <div class="bg-muted flex max-w-full items-center gap-3 rounded-lg py-1 pr-1 pl-3">
          <code class="min-w-0 font-mono text-sm break-words">{{ command }}</code>
          <button ivCopyButton class="size-11 shrink-0" label="Copy install command" [value]="command"></button>
        </div>
      </div>
    </div>
  `,
})
export class Cta01 {
  protected readonly command = 'npm install -g @acme/cli'
}

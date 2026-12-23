import { ChangeDetectionStrategy, Component } from '@angular/core'
import { IvCopyButton } from '@inlaylab/ivorie/copy-button'
import { steps } from './data'

export const meta = {
  title: 'How 01',
  description: 'Three numbered setup steps side by side, each with a command and a copy button.',
  category: 'how-it-works',
  tags: ['marketing', 'steps', 'code'],
}

/** The setup steps. Replace `steps` with your own. */
@Component({
  selector: 'app-how-01',
  imports: [IvCopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-12 md:py-16' },
  template: `
    <div class="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
      <header class="flex flex-col gap-2">
        <h2 class="cn-font-heading text-2xl font-semibold tracking-tight @2xl:text-3xl">From repository to live URL</h2>
        <p class="text-muted-foreground max-w-prose">Three commands, run once per project except the last one.</p>
      </header>
      <ol class="grid grid-cols-1 gap-8 @3xl:grid-cols-3 @3xl:gap-6">
        @for (s of steps; track s.title; let i = $index) {
          <li class="flex min-w-0 flex-col gap-3 border-t pt-4">
            <span class="text-muted-foreground font-mono text-sm tabular-nums" aria-hidden="true">{{ i + 1 }}</span>
            <h3 class="text-lg font-medium">{{ s.title }}</h3>
            <p class="text-muted-foreground flex-1 text-sm">{{ s.text }}</p>
            <div class="bg-muted flex items-center gap-2 rounded-lg py-1 pr-1 pl-3">
              <code class="min-w-0 flex-1 font-mono text-sm break-words">{{ s.command }}</code>
              <button ivCopyButton class="size-11 shrink-0" [value]="s.command" [label]="'Copy command for step ' + (i + 1)"></button>
            </div>
          </li>
        }
      </ol>
    </div>
  `,
})
export class How01 {
  protected readonly steps = steps
}

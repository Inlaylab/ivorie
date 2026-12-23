import { ChangeDetectionStrategy, Component, ElementRef, signal, viewChild } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvCopyButton } from '@inlaylab/ivorie/copy-button'
import { IV_EMPTY_IMPORTS } from '@inlaylab/ivorie/empty'
import { projectName, steps } from './data'

export const meta = {
  title: 'Empty Project 01',
  description: 'The first screen of a new project: three terminal steps to copy, or deploy a starter in one click.',
  category: 'errors',
  tags: ['empty-state', 'onboarding'],
}

/** A project with no deploys. */
@Component({
  selector: 'app-empty-project-01',
  imports: [IvButton, IvCopyButton, IV_EMPTY_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container/main block w-full p-4 md:p-6' },
  template: `
    <iv-empty class="mx-auto max-w-2xl border border-dashed">
      <iv-empty-header>
        <iv-empty-title>
          <h1 #heading tabindex="-1" class="outline-none">{{ queued() ? 'First deploy queued' : name + ' has no deploys yet' }}</h1>
        </iv-empty-title>
        <iv-empty-description>
          {{ queued() ? 'The starter is building for ' + name + '. Logs show here when it starts.' : 'Deploy from your terminal to see logs and traffic here.' }}
        </iv-empty-description>
      </iv-empty-header>
      <iv-empty-content class="max-w-md">
        @if (queued()) {
          <button ivButton variant="outline" class="min-h-11" data-cancel (click)="setQueued(false)">Cancel deploy</button>
        } @else {
          <ol class="flex w-full list-decimal flex-col gap-3 pl-5 text-left text-sm">
            @for (step of steps; track step.command) {
              <li>
                <span class="font-medium">{{ step.title }}</span>
                <div class="bg-muted mt-1 flex items-center gap-1 rounded-lg py-1 pr-1 pl-3">
                  <code class="min-w-0 flex-1 font-mono text-xs break-all">{{ step.command }}</code>
                  <button ivCopyButton class="size-11 @lg/main:size-8" [value]="step.command" [label]="'Copy command: ' + step.title"></button>
                </div>
              </li>
            }
          </ol>
          <p class="text-muted-foreground text-sm">No code yet?</p>
          <button ivButton class="min-h-11" data-starter (click)="setQueued(true)">Deploy a starter</button>
        }
      </iv-empty-content>
    </iv-empty>
  `,
})
export class EmptyProject01 {
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading')
  protected readonly name = projectName
  protected readonly steps = steps
  protected readonly queued = signal(false)

  /** Start or cancel the deploy on your server here. */
  protected setQueued(queued: boolean): void {
    this.queued.set(queued)
    // The pressed button goes away: move focus to what changed.
    this.heading().nativeElement.focus()
  }
}

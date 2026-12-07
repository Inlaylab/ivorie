import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IvProgress } from '@inlaylab/ivorie/progress'
import { SetupTask } from '../data'

/** Setup tasks with their progress. Your app passes `tasks` and handles `started`. */
@Component({
  selector: 'app-onboarding-02-checklist',
  imports: [IvButton, IV_CARD_IMPORTS, IvIcon, IvProgress],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <iv-card>
      <iv-card-header>
        <iv-card-title>Welcome</iv-card-title>
        <iv-card-description aria-live="polite">{{ count() }} of {{ tasks().length }} setup tasks done.</iv-card-description>
      </iv-card-header>
      <iv-card-content class="flex flex-col gap-4">
        <iv-progress aria-label="Setup progress" [value]="percent()" />
        @if (!skipped()) {
          <ul class="flex flex-col divide-y">
            @for (task of tasks(); track task.id) {
              <li class="flex items-center gap-3 py-3">
                <span class="flex size-5 shrink-0 items-center justify-center rounded-full border">
                  @if (task.done) {
                    <svg ivIcon="check" class="size-3" aria-hidden="true"></svg>
                  }
                </span>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-medium" [class.line-through]="task.done">{{ task.title }}</p>
                  @if (!task.done) {
                    <p class="text-muted-foreground text-sm">{{ task.text }}</p>
                  }
                </div>
                @if (task.done) {
                  <span class="text-muted-foreground text-sm">Done</span>
                } @else {
                  <button ivButton variant="outline" size="sm" type="button" (click)="started.emit(task)">{{ task.action }}</button>
                }
              </li>
            }
          </ul>
        }
        <button ivButton variant="ghost" size="sm" type="button" class="self-start" (click)="skipped.set(!skipped())">
          {{ skipped() ? 'Show checklist' : 'Skip for now' }}
        </button>
      </iv-card-content>
    </iv-card>
  `,
})
export class Checklist {
  readonly tasks = input.required<SetupTask[]>()
  readonly started = output<SetupTask>()

  protected readonly skipped = signal(false)
  protected readonly count = computed(() => this.tasks().filter((t) => t.done).length)
  protected readonly percent = computed(() => (this.count() / this.tasks().length) * 100)
}

import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core'
import { IvIdGenerator, cn } from '@inlaylab/ivorie/core'
import { IconName, IvIcon } from '@inlaylab/ivorie/icon'
import { IvShimmer } from '@inlaylab/ivorie/shimmer'

export type IvPlanStatus = 'pending' | 'running' | 'done' | 'failed'

export interface IvPlanStep {
  title: string
  status: IvPlanStatus
  /** A short note under the title. */
  detail?: string
}

const ICON: Record<IvPlanStatus, IconName> = { pending: 'minus', running: 'loader-circle', done: 'check', failed: 'x' }
const WORD: Record<IvPlanStatus, string> = { pending: 'Pending', running: 'Running', done: 'Done', failed: 'Failed' }

/** An agent's task list. Pass new `steps` as they change. */
@Component({
  selector: 'iv-plan',
  imports: [IvIcon, IvShimmer],
  host: { 'data-slot': 'plan', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-baseline justify-between gap-3">
      <span data-slot="plan-title" class="font-medium" [id]="titleId">{{ label() }}</span>
      <span data-slot="plan-count" class="text-muted-foreground text-xs tabular-nums" role="status">{{ done() }} of {{ steps().length }} done</span>
    </div>
    <ol class="flex flex-col gap-1.5" [attr.aria-labelledby]="titleId">
      @for (step of steps(); track $index) {
        <li data-slot="plan-step" [attr.data-status]="step.status" class="group/step flex items-start gap-2">
          <svg
            [ivIcon]="icon[step.status]"
            class="text-muted-foreground group-data-[status=done]/step:text-primary group-data-[status=failed]/step:text-destructive group-data-[status=running]/step:animate-spin motion-reduce:animate-none mt-0.5 size-4 shrink-0"
          ></svg>
          <span class="min-w-0">
            <span class="sr-only">{{ word[step.status] }}: </span>
            <iv-shimmer [active]="step.status === 'running'" class="group-data-[status=pending]/step:text-muted-foreground">{{ step.title }}</iv-shimmer>
            @if (step.detail) {
              <span class="text-muted-foreground block text-xs">{{ step.detail }}</span>
            }
          </span>
        </li>
      }
    </ol>
  `,
})
export class IvPlan {
  readonly steps = input.required<readonly IvPlanStep[]>()
  readonly label = input('Plan')
  readonly class = input('')

  protected readonly titleId = inject(IvIdGenerator).next('iv-plan-title')
  protected readonly icon = ICON
  protected readonly word = WORD
  protected readonly done = computed(() => this.steps().filter((s) => s.status === 'done').length)
  protected readonly classes = computed(() => cn('cn-plan flex w-full flex-col text-sm', this.class()))
}

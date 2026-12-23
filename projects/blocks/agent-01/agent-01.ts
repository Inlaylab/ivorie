import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IvPlan, IvPlanStep } from '@inlaylab/ivorie/plan'
import { IvReasoning } from '@inlaylab/ivorie/reasoning'
import { IvTool, IvToolStatus } from '@inlaylab/ivorie/tool'
import { IV_TRACE_IMPORTS } from '@inlaylab/ivorie/trace'
import { command, diff, task, thought, trace } from './data'

export const meta = {
  title: 'Agent 01',
  description: 'An agent run: its plan, its reasoning, the steps it took and a command that waits for approval.',
  category: 'ai',
  tags: ['agent', 'plan', 'tool', 'approval', 'trace'],
}

/** One agent run. `approve()` stands in for running the command. */
@Component({
  selector: 'app-agent-01',
  imports: [IvPlan, IvReasoning, IvTool, IV_TRACE_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full justify-center p-4 md:p-10' },
  template: `
    <div class="flex w-full max-w-2xl flex-col gap-4">
      <h1 class="text-xl font-semibold tracking-tight">{{ task }}</h1>
      <iv-plan [steps]="steps()" />
      <iv-reasoning [duration]="5">{{ thought }}</iv-reasoning>
      <iv-trace class="gap-1 text-sm">
        @for (line of trace; track line.title) {
          <iv-trace-line>
            <iv-trace-title>{{ line.title }}</iv-trace-title>
            <iv-trace-description>{{ line.detail }}</iv-trace-description>
          </iv-trace-line>
        }
      </iv-trace>
      <iv-tool name="edit_file" kind="diff" args="db/orders.sql" [result]="diff" />
      <iv-tool name="run_command" kind="terminal" [status]="status()" [args]="command" (approve)="approve()" (deny)="deny()" />
    </div>
  `,
})
export class Agent01 {
  protected readonly task = task
  protected readonly thought = thought
  protected readonly trace = trace
  protected readonly diff = diff
  protected readonly command = command
  protected readonly status = signal<IvToolStatus>('approval')
  protected readonly steps = computed<IvPlanStep[]>(() => [
    { title: 'Find the slow query', status: 'done' },
    { title: 'Add an index', status: 'done' },
    {
      title: 'Run the migration',
      status: this.status() === 'done' ? 'done' : this.status() === 'denied' ? 'failed' : 'pending',
    },
  ])

  protected approve(): void {
    // Run the command here, set 'running', then 'done' or 'error'.
    this.status.set('done')
  }

  protected deny(): void {
    this.status.set('denied')
  }
}

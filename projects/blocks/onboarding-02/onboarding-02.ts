import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { Checklist } from './components/checklist'
import { SetupTask, tasks } from './data'

export const meta = {
  title: 'Onboarding 02',
  description: 'A welcome checklist with a progress bar, one button per task and a way to skip.',
  category: 'onboarding',
  tags: ['checklist', 'welcome', 'progress'],
}

/** The page. Replace the handler with the action behind each task. */
@Component({
  selector: 'app-onboarding-02',
  imports: [Checklist],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full items-center justify-center p-6 md:p-10' },
  template: `
    <div class="w-full max-w-lg">
      <app-onboarding-02-checklist [tasks]="tasks()" (started)="start($event)" />
    </div>
  `,
})
export class Onboarding02 {
  protected readonly tasks = signal(tasks)

  protected start(task: SetupTask): void {
    // Open the screen for this task here. Mark it done when your app knows it is.
    this.tasks.update((list) => list.map((t) => (t.id === task.id ? { ...t, done: true } : t)))
  }
}

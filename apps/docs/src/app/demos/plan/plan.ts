import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvPlan, IvPlanStep } from '@inlaylab/ivorie/plan';

@Component({
  selector: 'demo-plan',
  imports: [IvPlan],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-plan class="max-w-md" [steps]="steps" />
  `,
})
export default class PlanDemo {
  protected readonly steps: IvPlanStep[] = [
    { title: 'Read the error logs', status: 'done' },
    { title: 'Find the failing query', status: 'running', detail: 'orders, last 24 hours' },
    { title: 'Write the migration', status: 'pending' },
  ];
}

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvPlan, IvPlanStep } from '@inlaylab/ivorie/plan';

@Component({
  selector: 'demo-plan-failed',
  imports: [IvPlan],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-plan class="max-w-md" label="Release 2.4" [steps]="steps" />
  `,
})
export default class PlanFailedDemo {
  protected readonly steps: IvPlanStep[] = [
    { title: 'Run the tests', status: 'done' },
    { title: 'Build the package', status: 'failed', detail: 'Type error in export.ts, line 42' },
    { title: 'Publish the notes', status: 'pending' },
  ];
}

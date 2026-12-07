import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvReasoning } from '@inlaylab/ivorie/reasoning';

@Component({
  selector: 'demo-reasoning',
  imports: [IvReasoning],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-reasoning class="w-full max-w-md" [duration]="6">
      Errors rose at 09:14, right after the deploy. The new query has no index, so I check the migration first.
    </iv-reasoning>
  `,
})
export default class ReasoningDemo {}

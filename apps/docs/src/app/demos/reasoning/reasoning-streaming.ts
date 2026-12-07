import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvReasoning } from '@inlaylab/ivorie/reasoning';

@Component({
  selector: 'demo-reasoning-streaming',
  imports: [IvButton, IvReasoning],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-md flex-col items-start gap-4">
      <iv-reasoning class="w-full" [streaming]="streaming()">
        Errors rose at 09:14, right after the deploy. The new query has no index, so I check the migration first.
      </iv-reasoning>
      <button ivButton type="button" variant="outline" size="sm" (click)="streaming.set(!streaming())">
        {{ streaming() ? 'Finish thinking' : 'Think again' }}
      </button>
    </div>
  `,
})
export default class ReasoningStreamingDemo {
  protected readonly streaming = signal(true);
}

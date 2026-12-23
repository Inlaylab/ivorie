import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideCircleCheck, lucideCircleX, lucideGitBranch, lucideUserPlus } from '@ng-icons/lucide';
import { IV_MARKER_IMPORTS } from '@inlaylab/ivorie/marker';

@Component({
  selector: 'demo-marker-events',
  imports: [IV_MARKER_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-md flex-col items-start gap-3">
      @for (e of events; track e.text) {
        <iv-marker variant="border" [class]="e.error ? 'text-destructive' : ''">
          <iv-marker-icon><ng-icon [svg]="e.icon" size="16" /></iv-marker-icon>
          <iv-marker-content>{{ e.text }}</iv-marker-content>
        </iv-marker>
      }
    </div>
  `,
})
export default class MarkerEventsDemo {
  protected readonly events = [
    { icon: lucideUserPlus, text: 'Maya joined the conversation', error: false },
    { icon: lucideGitBranch, text: 'Branched from "Release notes for 2.4"', error: false },
    { icon: lucideCircleCheck, text: 'Task finished in 42s', error: false },
    { icon: lucideCircleX, text: 'The model stopped: rate limit reached', error: true },
  ];
}

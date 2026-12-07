import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';
import { IV_MARKER_IMPORTS } from '@inlaylab/ivorie/marker';

@Component({
  selector: 'demo-marker',
  imports: [IV_MARKER_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-md flex-col gap-6">
      <iv-marker><iv-marker-content>Conversation started</iv-marker-content></iv-marker>
      <iv-marker variant="separator"><iv-marker-content>Today</iv-marker-content></iv-marker>
      <iv-marker variant="border">
        <iv-marker-icon><ng-icon [svg]="check" size="16" /></iv-marker-icon>
        <iv-marker-content>Task finished</iv-marker-content>
      </iv-marker>
    </div>
  `,
})
export default class MarkerDemo {
  protected readonly check = lucideCheck;
}

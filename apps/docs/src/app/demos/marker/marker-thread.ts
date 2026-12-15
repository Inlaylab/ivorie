import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideHistory } from '@ng-icons/lucide';
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble';
import { IV_MARKER_IMPORTS } from '@inlaylab/ivorie/marker';
import { IV_MESSAGE_IMPORTS } from '@inlaylab/ivorie/message';

@Component({
  selector: 'demo-marker-thread',
  imports: [IV_MARKER_IMPORTS, IV_MESSAGE_IMPORTS, IV_BUBBLE_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-message-group class="w-full max-w-md">
      <iv-marker variant="separator"><iv-marker-content>Yesterday</iv-marker-content></iv-marker>
      <iv-message align="end">
        <iv-message-content>
          <iv-bubble align="end"><iv-bubble-content>Draft the release notes for 2.4.</iv-bubble-content></iv-bubble>
        </iv-message-content>
      </iv-message>
      <iv-message>
        <iv-message-content><p class="text-sm">Done. They lead with the fixes, then the new exports.</p></iv-message-content>
      </iv-message>
      <iv-marker>
        <iv-marker-icon><ng-icon [svg]="historyIcon" size="16" /></iv-marker-icon>
        <iv-marker-content>Earlier messages were summarized</iv-marker-content>
      </iv-marker>
      <iv-marker variant="separator"><iv-marker-content>Today</iv-marker-content></iv-marker>
      <iv-message align="end">
        <iv-message-content>
          <iv-bubble align="end"><iv-bubble-content>Make them shorter.</iv-bubble-content></iv-bubble>
        </iv-message-content>
      </iv-message>
    </iv-message-group>
  `,
})
export default class MarkerThreadDemo {
  protected readonly historyIcon = lucideHistory;
}

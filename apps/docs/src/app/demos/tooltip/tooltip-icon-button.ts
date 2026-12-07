import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideSettings } from '@ng-icons/lucide';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_TOOLTIP_IMPORTS } from '@inlaylab/ivorie/tooltip';

@Component({
  selector: 'demo-tooltip-icon-button',
  imports: [IV_TOOLTIP_IMPORTS, IvButton, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-tooltip>
      <button ivButton ivTooltipTrigger variant="ghost" size="icon" aria-label="Settings">
        <ng-icon [svg]="settings" size="16" />
      </button>
      <iv-tooltip-content>Settings</iv-tooltip-content>
    </iv-tooltip>
  `,
})
export default class TooltipIconButtonDemo {
  protected readonly settings = lucideSettings;
}

import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IV_ALERT_IMPORTS } from '@inlaylab/ivorie/alert';
import { IvButton } from '@inlaylab/ivorie/button';
import { NgIcon } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';

@Component({
  selector: 'demo-alert-action',
  imports: [IV_ALERT_IMPORTS, IvButton, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <iv-alert class="w-full max-w-md">
        <iv-alert-title>Update available</iv-alert-title>
        <iv-alert-description>A new version is ready to install.</iv-alert-description>
        <iv-alert-action>
          <button ivButton size="icon-xs" variant="ghost" aria-label="Dismiss" (click)="open.set(false)">
            <ng-icon [svg]="x" size="16" />
          </button>
        </iv-alert-action>
      </iv-alert>
    }
  `,
})
export default class AlertActionDemo {
  protected readonly x = lucideX;

  protected readonly open = signal(true);
}

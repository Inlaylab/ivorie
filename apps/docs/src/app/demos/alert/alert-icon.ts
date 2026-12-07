import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_ALERT_IMPORTS } from '@inlaylab/ivorie/alert';
import { NgIcon } from '@ng-icons/core';
import { lucideCircleAlert } from '@ng-icons/lucide';

@Component({
  selector: 'demo-alert-icon',
  imports: [IV_ALERT_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-alert variant="destructive" class="w-full max-w-md">
      <ng-icon [svg]="circleAlert" size="16" />
      <iv-alert-title>Error</iv-alert-title>
      <iv-alert-description>Your session has expired.</iv-alert-description>
    </iv-alert>
  `,
})
export default class AlertIconDemo {
  protected readonly circleAlert = lucideCircleAlert;
}

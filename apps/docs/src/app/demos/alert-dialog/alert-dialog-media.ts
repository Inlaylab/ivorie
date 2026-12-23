import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideTrash2 } from '@ng-icons/lucide';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_ALERT_DIALOG_IMPORTS } from '@inlaylab/ivorie/alert-dialog';

@Component({
  selector: 'demo-alert-dialog-media',
  imports: [IV_ALERT_DIALOG_IMPORTS, IvButton, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button ivButton variant="outline" [ivAlertDialogTrigger]="tpl">Delete account</button>

    <ng-template #tpl>
      <iv-alert-dialog-header>
        <iv-alert-dialog-media>
          <ng-icon [svg]="trash2" size="16" />
        </iv-alert-dialog-media>
        <iv-alert-dialog-title>Delete account?</iv-alert-dialog-title>
        <iv-alert-dialog-description>This cannot be undone.</iv-alert-dialog-description>
      </iv-alert-dialog-header>
      <iv-alert-dialog-footer>
        <button ivAlertDialogCancel>Cancel</button>
        <button ivAlertDialogAction variant="destructive">Delete</button>
      </iv-alert-dialog-footer>
    </ng-template>
  `,
})
export default class AlertDialogMediaDemo {
  protected readonly trash2 = lucideTrash2;
}

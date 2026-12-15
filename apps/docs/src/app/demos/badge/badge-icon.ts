import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvBadge } from '@inlaylab/ivorie/badge';
import { NgIcon } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';

@Component({
  selector: 'demo-badge-icon',
  imports: [IvBadge, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-badge variant="secondary">
      <ng-icon [svg]="check" size="16" />
      Verified
    </iv-badge>
  `,
})
export default class BadgeIconDemo {
  protected readonly check = lucideCheck;
}

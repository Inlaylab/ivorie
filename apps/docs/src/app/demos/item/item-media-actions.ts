import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_ITEM_IMPORTS } from '@inlaylab/ivorie/item';
import { IvButton } from '@inlaylab/ivorie/button';
import { NgIcon } from '@ng-icons/core';
import { lucideChevronRight, lucideUser } from '@ng-icons/lucide';

@Component({
  selector: 'demo-item-media-actions',
  imports: [IV_ITEM_IMPORTS, IvButton, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-item-group class="w-full max-w-sm">
      <iv-item variant="outline">
        <iv-item-media variant="icon">
          <ng-icon [svg]="user" size="16" />
        </iv-item-media>
        <iv-item-content>
          <iv-item-title>Profile</iv-item-title>
          <p ivItemDescription>Manage your account details.</p>
        </iv-item-content>
        <iv-item-actions>
          <button ivButton variant="ghost" size="icon-sm" aria-label="Open profile">
            <ng-icon [svg]="chevronRight" size="16" />
          </button>
        </iv-item-actions>
      </iv-item>
    </iv-item-group>
  `,
})
export default class ItemMediaActionsDemo {
  protected readonly user = lucideUser;
  protected readonly chevronRight = lucideChevronRight;
}

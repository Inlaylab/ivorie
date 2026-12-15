import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideHouse, lucideSettings } from '@ng-icons/lucide';
import { IV_TABS_IMPORTS } from '@inlaylab/ivorie/tabs';

@Component({
  selector: 'demo-tabs-icons',
  imports: [IV_TABS_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-tabs defaultValue="home" class="w-80">
      <iv-tabs-list>
        <iv-tabs-trigger value="home"><ng-icon [svg]="house" size="16" />Home</iv-tabs-trigger>
        <iv-tabs-trigger value="settings"><ng-icon [svg]="settings" size="16" />Settings</iv-tabs-trigger>
      </iv-tabs-list>
      <iv-tabs-content value="home">Your latest updates at a glance.</iv-tabs-content>
      <iv-tabs-content value="settings">Manage preferences and notifications.</iv-tabs-content>
    </iv-tabs>
  `,
})
export default class TabsIconsDemo {
  protected readonly house = lucideHouse;
  protected readonly settings = lucideSettings;
}

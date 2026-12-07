import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input';
import { NgIcon } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';

@Component({
  selector: 'demo-input-group-icon',
  imports: [IV_INPUT_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-input-group class="w-full max-w-sm">
      <iv-input-group-addon>
        <ng-icon [svg]="search" size="16" />
      </iv-input-group-addon>
      <input ivInputGroupInput placeholder="Search users" aria-label="Search users" />
    </iv-input-group>
  `,
})
export default class InputGroupIconDemo {
  protected readonly search = lucideSearch;
}

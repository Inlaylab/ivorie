import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input';
import { NgIcon } from '@ng-icons/core';
import { lucideEye, lucideEyeOff } from '@ng-icons/lucide';

@Component({
  selector: 'demo-input-group-button',
  imports: [IV_INPUT_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-input-group class="w-full max-w-sm">
      <input ivInputGroupInput [type]="show() ? 'text' : 'password'" placeholder="Password" aria-label="Password" />
      <iv-input-group-addon align="inline-end">
        <iv-input-group-button size="icon-xs" aria-label="Toggle password" (click)="show.set(!show())">
          @if (show()) {
            <ng-icon [svg]="eyeOff" size="16" />
          } @else {
            <ng-icon [svg]="eye" size="16" />
          }
        </iv-input-group-button>
      </iv-input-group-addon>
    </iv-input-group>
  `,
})
export default class InputGroupButtonDemo {
  protected readonly eyeOff = lucideEyeOff;
  protected readonly eye = lucideEye;

  protected readonly show = signal(false);
}

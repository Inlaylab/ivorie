import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvToggle } from '@inlaylab/ivorie/toggle';
import { NgIcon } from '@ng-icons/core';
import { lucideBold } from '@ng-icons/lucide';

@Component({
  selector: 'demo-toggle',
  imports: [IvToggle, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center gap-3">
      <button ivToggle aria-label="Toggle bold"><ng-icon [svg]="bold" size="16" /></button>
      <p class="text-muted-foreground text-sm">Press to toggle bold.</p>
    </div>
  `,
})
export default class ToggleDemo {
  protected readonly bold = lucideBold;
}

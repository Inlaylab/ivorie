import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvToggle } from '@inlaylab/ivorie/toggle';
import { NgIcon } from '@ng-icons/core';
import { lucideUnderline } from '@ng-icons/lucide';

@Component({
  selector: 'demo-toggle-disabled',
  imports: [IvToggle, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center gap-3">
      <button ivToggle disabled aria-label="Toggle underline"><ng-icon [svg]="underline" size="16" /></button>
      <p class="text-muted-foreground text-sm">Underline is unavailable.</p>
    </div>
  `,
})
export default class ToggleDisabledDemo {
  protected readonly underline = lucideUnderline;
}

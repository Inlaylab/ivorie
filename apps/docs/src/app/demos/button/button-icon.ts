import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { NgIcon } from '@ng-icons/core';
import { lucideArrowRight } from '@ng-icons/lucide';

@Component({
  selector: 'demo-button-icon',
  imports: [IvButton, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-2">
      <button ivButton variant="outline" size="icon" aria-label="Next">
        <ng-icon [svg]="arrowRight" size="16" />
      </button>
      <button ivButton>
        Continue
        <ng-icon [svg]="arrowRight" size="16" />
      </button>
    </div>
  `,
})
export default class ButtonIconDemo {
  protected readonly arrowRight = lucideArrowRight;
}

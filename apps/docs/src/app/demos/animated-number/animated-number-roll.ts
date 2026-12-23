import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvAnimatedNumber } from '@inlaylab/ivorie/animated-number';

@Component({
  selector: 'demo-animated-number-roll',
  imports: [IvButton, IvAnimatedNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center gap-4">
      <iv-animated-number class="text-4xl font-semibold" animation="roll" [value]="users()" [format]="compact" />
      <button ivButton variant="outline" (click)="users.set(users() + 1370)">Add sign-ups</button>
    </div>
  `,
})
export default class AnimatedNumberRollDemo {
  protected readonly compact: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };
  protected readonly users = signal(48200);
}

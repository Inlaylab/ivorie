import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvAnimatedNumber } from '@inlaylab/ivorie/animated-number';

@Component({
  selector: 'demo-animated-number',
  imports: [IvButton, IvAnimatedNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center gap-4">
      <iv-animated-number class="text-4xl font-semibold" [value]="spend()" [format]="usd" />
      <button ivButton variant="outline" (click)="spend.set(spend() + 480)">Add a month</button>
    </div>
  `,
})
export default class AnimatedNumberDemo {
  protected readonly usd: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 };
  protected readonly spend = signal(1240);
}

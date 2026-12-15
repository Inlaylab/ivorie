import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvNumberField } from '@inlaylab/ivorie/number-field';

@Component({
  selector: 'demo-number-field',
  imports: [IvNumberField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-number-field aria-label="Quantity" [min]="0" [max]="99" [(value)]="quantity" class="max-w-40" />
  `,
})
export default class NumberFieldDemo {
  readonly quantity = signal<number | null>(1);
}

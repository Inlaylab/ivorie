import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvLabel } from '@inlaylab/ivorie/input';
import { IvNumberField } from '@inlaylab/ivorie/number-field';

@Component({
  selector: 'demo-number-field-format',
  imports: [IvNumberField, IvLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid w-full max-w-56 gap-4">
      <div class="grid gap-2">
        <label ivLabel for="price">Price</label>
        <iv-number-field
          id="price"
          locale="de-DE"
          [formatOptions]="{ style: 'currency', currency: 'EUR' }"
          [min]="0"
          [step]="0.5"
          [(value)]="price"
        />
      </div>
      <div class="grid gap-2">
        <label ivLabel for="discount">Discount</label>
        <iv-number-field
          id="discount"
          [formatOptions]="{ style: 'percent' }"
          [min]="0"
          [max]="1"
          [step]="0.05"
          [(value)]="discount"
        />
      </div>
      <p class="text-muted-foreground text-sm">Values: {{ price() }} and {{ discount() }}</p>
    </div>
  `,
})
export default class NumberFieldFormatDemo {
  readonly price = signal<number | null>(1299.5);
  readonly discount = signal<number | null>(0.15);
}

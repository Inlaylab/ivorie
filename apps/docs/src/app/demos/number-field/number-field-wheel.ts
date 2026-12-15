import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvNumberField } from '@inlaylab/ivorie/number-field';

@Component({
  selector: 'demo-number-field-wheel',
  imports: [IvNumberField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-number-field aria-label="Font size" [wheel]="true" [value]="16" [min]="8" [max]="72" class="max-w-40" />
  `,
})
export default class NumberFieldWheelDemo {}

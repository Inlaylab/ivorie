import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, max, min, required } from '@angular/forms/signals';
import { IvNumberField } from '@inlaylab/ivorie/number-field';

@Component({
  selector: 'demo-number-field-signal-forms',
  imports: [IvNumberField, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid w-full max-w-40 gap-2">
      <iv-number-field aria-label="Guests" [formField]="f.guests" />
      <p class="text-muted-foreground text-sm">Guests: {{ model().guests }} · {{ f.guests().valid() ? 'valid' : 'invalid' }}</p>
    </div>
  `,
})
export default class NumberFieldSignalFormsDemo {
  readonly model = signal({ guests: 2 as number | null });
  readonly f = form(this.model, (p) => {
    required(p.guests);
    min(p.guests, 1);
    max(p.guests, 12);
  });
}

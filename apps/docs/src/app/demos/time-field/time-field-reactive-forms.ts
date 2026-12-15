import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { IvTimeField } from '@inlaylab/ivorie/time-field';

@Component({
  selector: 'demo-time-field-reactive-forms',
  imports: [ReactiveFormsModule, IvTimeField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-2">
      <span id="tf-open" class="text-sm font-medium">Opens at</span>
      <iv-time-field aria-labelledby="tf-open" [formControl]="opens" />
      <p class="text-sm text-muted-foreground">Value: {{ opens.value ?? 'incomplete' }}</p>
    </div>
  `,
})
export default class TimeFieldReactiveFormsDemo {
  protected readonly opens = new FormControl<string | null>('08:00', Validators.required);
}

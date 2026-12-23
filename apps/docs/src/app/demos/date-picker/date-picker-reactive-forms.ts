import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { IvDatePicker } from '@inlaylab/ivorie/date-picker';

@Component({
  selector: 'demo-date-picker-reactive-forms',
  imports: [ReactiveFormsModule, IvDatePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-2">
      <label for="dp-start" class="text-sm font-medium">Start date</label>
      <iv-date-picker id="dp-start" locale="de-DE" [formControl]="start" [minDate]="min" class="w-60" />
      <p class="text-sm text-muted-foreground">Value: {{ start.value?.toDateString() ?? 'none' }}</p>
    </div>
  `,
})
export default class DatePickerReactiveFormsDemo {
  protected readonly min = new Date(2026, 0, 1);
  protected readonly start = new FormControl<Date | null>(new Date(2026, 2, 4));
}

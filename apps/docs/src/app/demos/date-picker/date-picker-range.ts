import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IvDateRange } from '@inlaylab/ivorie/calendar';
import { IvDatePicker } from '@inlaylab/ivorie/date-picker';

@Component({
  selector: 'demo-date-picker-range',
  imports: [FormsModule, IvDatePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<iv-date-picker mode="range" aria-label="Trip dates" [(ngModel)]="trip" class="w-80" />`,
})
export default class DatePickerRangeDemo {
  protected readonly trip = signal<IvDateRange | null>({ from: new Date(2026, 0, 20), to: new Date(2026, 1, 9) });
}

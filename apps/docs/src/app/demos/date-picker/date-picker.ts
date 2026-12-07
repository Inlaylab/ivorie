import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IvDatePicker } from '@inlaylab/ivorie/date-picker';

@Component({
  selector: 'demo-date-picker',
  imports: [FormsModule, IvDatePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<iv-date-picker aria-label="Due date" [(ngModel)]="date" class="w-60" />`,
})
export default class DatePickerDemo {
  protected readonly date = signal<Date | null>(new Date(2026, 0, 15));
}

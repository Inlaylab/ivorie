import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IvDateRange } from '@inlaylab/ivorie/calendar';
import { IvDatePicker, IvDatePreset } from '@inlaylab/ivorie/date-picker';

const today = () => new Date(new Date().setHours(0, 0, 0, 0));
const daysAgo = (n: number) => new Date(today().setDate(today().getDate() - n));

@Component({
  selector: 'demo-date-picker-presets',
  imports: [FormsModule, IvDatePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<iv-date-picker mode="range" aria-label="Report period" [presets]="presets" [(ngModel)]="period" class="w-80" />`,
})
export default class DatePickerPresetsDemo {
  protected readonly period = signal<IvDateRange | null>(null);
  protected readonly presets: IvDatePreset[] = [
    { label: 'Today', value: () => ({ from: today(), to: today() }) },
    { label: 'Yesterday', value: () => ({ from: daysAgo(1), to: daysAgo(1) }) },
    { label: 'Last 7 days', value: () => ({ from: daysAgo(6), to: today() }) },
    { label: 'Last 30 days', value: () => ({ from: daysAgo(29), to: today() }) },
  ];
}

import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IvTimeField } from '@inlaylab/ivorie/time-field';

@Component({
  selector: 'demo-time-field-hour-cycle',
  imports: [FormsModule, IvTimeField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-4">
      <iv-time-field aria-label="12-hour time" [hourCycle]="12" [(ngModel)]="time" />
      <iv-time-field aria-label="24-hour time" [hourCycle]="24" [(ngModel)]="time" />
      <iv-time-field aria-label="Korean time" locale="ko" [(ngModel)]="time" />
    </div>
  `,
})
export default class TimeFieldHourCycleDemo {
  protected readonly time = signal<string | null>('18:45');
}

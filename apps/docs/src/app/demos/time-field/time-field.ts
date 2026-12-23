import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IvTimeField } from '@inlaylab/ivorie/time-field';

@Component({
  selector: 'demo-time-field',
  imports: [FormsModule, IvTimeField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<iv-time-field aria-label="Meeting time" [(ngModel)]="time" />`,
})
export default class TimeFieldDemo {
  protected readonly time = signal<string | null>('09:30');
}

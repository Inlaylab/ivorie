import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvEditable } from '@inlaylab/ivorie/editable';

@Component({
  selector: 'demo-editable-events',
  imports: [IvEditable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid w-full max-w-64 gap-2">
      <iv-editable
        aria-label="Task title"
        [(value)]="title"
        (save)="log.set('Saved: ' + $event)"
        (cancel)="log.set('Cancelled')"
      />
      <p class="text-muted-foreground text-sm">{{ log() }}</p>
    </div>
  `,
})
export default class EditableEventsDemo {
  readonly title = signal('Write release notes');
  readonly log = signal('Enter saves, Escape cancels.');
}

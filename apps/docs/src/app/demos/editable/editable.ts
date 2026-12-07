import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvEditable } from '@inlaylab/ivorie/editable';

@Component({
  selector: 'demo-editable',
  imports: [IvEditable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-editable aria-label="Board name" placeholder="Untitled board" [(value)]="name" class="max-w-64" />
  `,
})
export default class EditableDemo {
  readonly name = signal('Q3 launch plan');
}

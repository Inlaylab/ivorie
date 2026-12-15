import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvEditable } from '@inlaylab/ivorie/editable';

@Component({
  selector: 'demo-editable-focus',
  imports: [IvEditable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-editable aria-label="Display name" activateOn="focus" value="Mara Lind" class="max-w-64" />
  `,
})
export default class EditableFocusDemo {}

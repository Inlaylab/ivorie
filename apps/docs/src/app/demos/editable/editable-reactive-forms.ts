import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { IvEditable } from '@inlaylab/ivorie/editable';

@Component({
  selector: 'demo-editable-reactive-forms',
  imports: [IvEditable, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid w-full max-w-64 gap-2">
      <iv-editable aria-label="Project name" placeholder="Name the project" [formControl]="name" />
      <p class="text-muted-foreground text-sm">Value: "{{ name.value }}" · {{ name.valid ? 'valid' : 'invalid' }}</p>
    </div>
  `,
})
export default class EditableReactiveFormsDemo {
  readonly name = new FormControl('', Validators.required);
}

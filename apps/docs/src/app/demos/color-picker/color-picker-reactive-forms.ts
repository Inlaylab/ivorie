import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { IvColorPickerTrigger } from '@inlaylab/ivorie/color-picker';

@Component({
  selector: 'demo-color-picker-reactive-forms',
  imports: [IvColorPickerTrigger, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="flex flex-col gap-3" [formGroup]="form">
      <div class="flex items-center justify-between gap-6">
        <span class="text-sm">Label color</span>
        <iv-color-picker-trigger aria-label="Label color" formControlName="label" />
      </div>
      <div class="flex items-center justify-between gap-6">
        <span class="text-sm">Highlight</span>
        <iv-color-picker-trigger aria-label="Highlight" formControlName="highlight" />
      </div>
      <p class="text-muted-foreground font-mono text-xs">{{ form.value.label }} · {{ form.value.highlight }}</p>
    </form>
  `,
})
export default class ColorPickerReactiveFormsDemo {
  protected readonly form = new FormGroup({
    label: new FormControl('#7c3aed'),
    highlight: new FormControl('#facc1580'),
  });
}

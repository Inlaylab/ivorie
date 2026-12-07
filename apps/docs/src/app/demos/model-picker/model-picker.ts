import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvModelPicker } from '@inlaylab/ivorie/model-picker';

@Component({
  selector: 'demo-model-picker',
  imports: [IvModelPicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-model-picker [models]="models" value="balanced" />
  `,
})
export default class ModelPickerDemo {
  protected readonly models = [
    { id: 'fast', name: 'Fast', description: 'Short answers, low cost' },
    { id: 'balanced', name: 'Balanced', description: 'Everyday work' },
    { id: 'deep', name: 'Deep', description: 'Long reasoning' },
  ];
}

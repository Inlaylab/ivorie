import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvContextMeter } from '@inlaylab/ivorie/context-meter';
import { IvModelPicker } from '@inlaylab/ivorie/model-picker';
import { IV_PROMPT_INPUT_IMPORTS } from '@inlaylab/ivorie/prompt-input';

@Component({
  selector: 'demo-model-picker-composer',
  imports: [IvContextMeter, IvModelPicker, IV_PROMPT_INPUT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form ivPromptInput class="w-full max-w-md">
      <textarea ivPromptInputTextarea placeholder="Ask anything"></textarea>
      <iv-prompt-input-toolbar>
        <iv-prompt-input-tools>
          <iv-model-picker class="w-36" [models]="models" value="balanced" />
          <iv-context-meter used="84000" max="200000" />
        </iv-prompt-input-tools>
        <button ivPromptInputSubmit></button>
      </iv-prompt-input-toolbar>
    </form>
  `,
})
export default class ModelPickerComposerDemo {
  protected readonly models = [
    { id: 'fast', name: 'Fast', description: 'Short answers, low cost' },
    { id: 'balanced', name: 'Balanced', description: 'Everyday work' },
    { id: 'deep', name: 'Deep', description: 'Long reasoning' },
  ];
}

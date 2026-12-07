import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IV_PROMPT_INPUT_IMPORTS } from '@inlaylab/ivorie/prompt-input';
import { IV_SUGGESTIONS_IMPORTS } from '@inlaylab/ivorie/suggestions';

@Component({
  selector: 'demo-suggestions',
  imports: [IV_SUGGESTIONS_IMPORTS, IV_PROMPT_INPUT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-lg flex-col gap-3">
      <iv-suggestions (pick)="draft.set($event)">
        @for (text of prompts; track text) {
          <button ivSuggestion>{{ text }}</button>
        }
      </iv-suggestions>
      <form ivPromptInput [(value)]="draft">
        <textarea ivPromptInputTextarea placeholder="Ask anything"></textarea>
        <iv-prompt-input-toolbar><iv-prompt-input-tools /><button ivPromptInputSubmit></button></iv-prompt-input-toolbar>
      </form>
    </div>
  `,
})
export default class SuggestionsDemo {
  protected readonly draft = signal('');
  protected readonly prompts = [
    'Summarize last week’s incidents',
    'Draft release notes for 2.4',
    'Explain the invoice export',
    'Find the slowest endpoints',
  ];
}

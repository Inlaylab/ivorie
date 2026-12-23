import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IV_MENTION_IMPORTS, IvMentionSources } from '@inlaylab/ivorie/mention';
import { IV_PROMPT_INPUT_IMPORTS, PromptInputMessage } from '@inlaylab/ivorie/prompt-input';

@Component({
  selector: 'demo-mention-prompt-input',
  imports: [IV_MENTION_IMPORTS, IV_PROMPT_INPUT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-lg flex-col gap-3">
      <form ivPromptInput (send)="send($event)">
        <textarea ivPromptInputTextarea placeholder="Ask, @ a file, / a command" [ivMention]="sources"></textarea>
        <iv-prompt-input-toolbar>
          <iv-prompt-input-tools />
          <button ivPromptInputSubmit></button>
        </iv-prompt-input-toolbar>
      </form>
      <p class="text-muted-foreground text-sm" aria-live="polite">{{ note() }}</p>
    </div>
  `,
})
export default class MentionPromptInputDemo {
  protected readonly note = signal('While the list is open, Enter picks an item. Then Enter sends.');
  protected readonly sources: IvMentionSources = {
    '@': [
      { value: 'src/app.ts', label: 'app.ts', description: 'src' },
      { value: 'src/routes.ts', label: 'routes.ts', description: 'src' },
      { value: 'README.md', label: 'README.md', description: 'root' },
    ],
    '/': [
      { value: 'explain', label: 'explain', description: 'Explain the code' },
      { value: 'test', label: 'test', description: 'Write tests' },
      { value: 'review', label: 'review', description: 'Review a change' },
    ],
  };

  protected send({ text }: PromptInputMessage): void {
    this.note.set(`Sent "${text}".`);
  }
}

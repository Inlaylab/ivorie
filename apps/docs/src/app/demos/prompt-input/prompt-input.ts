import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { IV_PROMPT_INPUT_IMPORTS, PromptInputMessage, PromptInputStatus } from '@inlaylab/ivorie/prompt-input';
import { IV_SELECT_IMPORTS } from '@inlaylab/ivorie/select';

@Component({
  selector: 'demo-prompt-input',
  imports: [IV_PROMPT_INPUT_IMPORTS, IV_SELECT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-lg flex-col gap-3">
      <form ivPromptInput [status]="status()" (send)="send($event)" (stop)="stop()">
        <iv-prompt-input-attachments />
        <textarea ivPromptInputTextarea placeholder="Ask about your project, or drop a file"></textarea>
        <iv-prompt-input-toolbar>
          <iv-prompt-input-tools>
            <button ivPromptInputAttach></button>
            <iv-select [(value)]="model" size="sm">
              <iv-select-trigger class="border-none shadow-none" aria-label="Model" />
              <iv-select-content>
                <iv-select-item value="fast">Fast</iv-select-item>
                <iv-select-item value="thorough">Thorough</iv-select-item>
              </iv-select-content>
            </iv-select>
          </iv-prompt-input-tools>
          <button ivPromptInputSubmit></button>
        </iv-prompt-input-toolbar>
      </form>
      <p class="text-sm text-muted-foreground" aria-live="polite">{{ note() }}</p>
    </div>
  `,
})
export default class PromptInputDemo {
  protected readonly model = signal('fast');
  protected readonly status = signal<PromptInputStatus>('ready');
  protected readonly note = signal('Enter sends. Shift+Enter starts a new line.');
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clear());
  }

  protected send({ text, files }: PromptInputMessage): void {
    const attached = files.length ? ` with ${files.length} file${files.length > 1 ? 's' : ''}` : '';
    this.note.set(`Sent "${text}"${attached} to the ${this.model()} model.`);
    // Stands in for a model: waits, streams for two seconds, then is ready again.
    this.status.set('submitted');
    this.timers = [
      setTimeout(() => this.status.set('streaming'), 600),
      setTimeout(() => this.status.set('ready'), 2600),
    ];
  }

  protected stop(): void {
    this.clear();
    this.status.set('ready');
    this.note.set('Stopped.');
  }

  private clear(): void {
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }
}

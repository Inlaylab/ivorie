import { ChangeDetectionStrategy, Component, ElementRef, signal, viewChild } from '@angular/core'
import { IvModelPicker } from '@inlaylab/ivorie/model-picker'
import { IV_PROMPT_INPUT_IMPORTS, IvPromptInputTextarea, PromptInputMessage } from '@inlaylab/ivorie/prompt-input'
import { IV_SUGGESTIONS_IMPORTS } from '@inlaylab/ivorie/suggestions'
import { models, suggestions } from './data'

export const meta = {
  title: 'Prompt 01',
  description: 'A centered message field with a model picker, attachments and starter prompts.',
  category: 'ai',
  tags: ['prompt', 'composer', 'suggestions', 'models'],
}

/** A composer on its own page. Send the message and the chosen model to your API. */
@Component({
  selector: 'app-prompt-01',
  imports: [IV_PROMPT_INPUT_IMPORTS, IV_SUGGESTIONS_IMPORTS, IvModelPicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full items-center justify-center p-4 md:p-10' },
  template: `
    <div class="flex w-full max-w-2xl flex-col gap-5">
      <h1 class="text-center text-2xl font-semibold tracking-tight">Where should we start?</h1>
      <form ivPromptInput [(value)]="draft" (send)="send($event)">
        <iv-prompt-input-attachments />
        <textarea ivPromptInputTextarea placeholder="Ask Acme Assistant" aria-label="Message Acme Assistant"></textarea>
        <iv-prompt-input-toolbar>
          <iv-prompt-input-tools>
            <button ivPromptInputAttach></button>
            <iv-model-picker class="w-40" [models]="models" [value]="model()" (valueChange)="model.set($event)" />
          </iv-prompt-input-tools>
          <button ivPromptInputSubmit></button>
        </iv-prompt-input-toolbar>
      </form>
      <iv-suggestions class="flex-wrap justify-center" (pick)="fill($event)">
        @for (text of suggestions; track text) {
          <button ivSuggestion>{{ text }}</button>
        }
      </iv-suggestions>
    </div>
  `,
})
export class Prompt01 {
  protected readonly models = models
  protected readonly suggestions = suggestions
  protected readonly model = signal<string | null>(models[0].id)
  protected readonly draft = signal('')
  private readonly field = viewChild.required(IvPromptInputTextarea, { read: ElementRef<HTMLTextAreaElement> })

  protected fill(text: string): void {
    this.draft.set(text)
    this.field().nativeElement.focus()
  }

  protected send(message: PromptInputMessage): void {
    // Send the message and this.model() to your API here.
    void message
  }
}

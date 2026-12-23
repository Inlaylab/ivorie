import { ChangeDetectionStrategy, Component, ElementRef, signal, viewChild } from '@angular/core'
import { IV_PROMPT_INPUT_IMPORTS, IvPromptInputTextarea, PromptInputMessage } from '@inlaylab/ivorie/prompt-input'
import { IV_SUGGESTIONS_IMPORTS } from '@inlaylab/ivorie/suggestions'
import { suggestions } from './data'

export const meta = {
  title: 'Chat 01',
  description: 'A new chat: a greeting, the message field with attachments, and starter prompts that fill the field.',
  category: 'ai',
  tags: ['chat', 'messages', 'prompt'],
}

/** The first screen of a chat. Send the message to your model and open the thread. */
@Component({
  selector: 'app-chat-01',
  imports: [IV_PROMPT_INPUT_IMPORTS, IV_SUGGESTIONS_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full items-center justify-center p-4 md:p-10' },
  template: `
    <div class="flex w-full max-w-2xl flex-col gap-6">
      <div class="flex flex-col gap-1.5 text-center">
        <h1 class="text-2xl font-semibold tracking-tight">What are you working on?</h1>
        <p class="text-muted-foreground text-sm">Ask about your projects, docs and data. Attach a file to ask about it.</p>
      </div>
      <form ivPromptInput [(value)]="draft" (send)="send($event)">
        <iv-prompt-input-attachments />
        <textarea ivPromptInputTextarea placeholder="Ask Acme Assistant" aria-label="Message Acme Assistant"></textarea>
        <iv-prompt-input-toolbar>
          <iv-prompt-input-tools>
            <button ivPromptInputAttach></button>
          </iv-prompt-input-tools>
          <button ivPromptInputSubmit></button>
        </iv-prompt-input-toolbar>
      </form>
      <!-- A pick fills the field to edit; it does not send. -->
      <iv-suggestions class="flex-wrap justify-center" (pick)="fill($event)">
        @for (text of suggestions; track text) {
          <button ivSuggestion>{{ text }}</button>
        }
      </iv-suggestions>
    </div>
  `,
})
export class Chat01 {
  protected readonly suggestions = suggestions
  protected readonly draft = signal('')
  private readonly field = viewChild.required(IvPromptInputTextarea, { read: ElementRef<HTMLTextAreaElement> })

  /** Puts a suggestion in the field and focuses it, so Enter sends it. */
  protected fill(text: string): void {
    this.draft.set(text)
    this.field().nativeElement.focus()
  }

  protected send(message: PromptInputMessage): void {
    // Create the chat with your API here, then navigate to its thread.
    void message
  }
}

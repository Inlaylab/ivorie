import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CODE_BLOCK_IMPORTS } from '@inlaylab/ivorie/code-block'
import { IV_MESSAGE_IMPORTS } from '@inlaylab/ivorie/message'
import { IV_PROMPT_INPUT_IMPORTS, PromptInputMessage } from '@inlaylab/ivorie/prompt-input'
import { artifact, messages } from './data'

export const meta = {
  title: 'Chat 03',
  description: 'A chat with an artifact panel: the file the assistant wrote sits beside the thread.',
  category: 'ai',
  tags: ['chat', 'artifact', 'code', 'panel'],
}

/** A thread and the file it made. On a narrow screen the panel goes below the thread. */
@Component({
  selector: 'app-chat-03',
  imports: [IV_BUBBLE_IMPORTS, IvButton, IV_CODE_BLOCK_IMPORTS, IV_MESSAGE_IMPORTS, IV_PROMPT_INPUT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container flex h-svh w-full' },
  template: `
    <div class="flex min-h-0 w-full flex-col @3xl:flex-row">
      <main class="flex min-h-0 min-w-0 flex-1 flex-col gap-4 p-4">
        <h1 class="sr-only">Chat</h1>
        <div class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto" tabindex="0" role="log" aria-label="Messages">
          @for (message of messages(); track $index) {
            <iv-message [align]="message.role === 'user' ? 'end' : 'start'">
              <iv-message-content>
                <iv-bubble [align]="message.role === 'user' ? 'end' : 'start'" [variant]="message.role === 'user' ? 'default' : 'ghost'">
                  <iv-bubble-content class="whitespace-pre-wrap">{{ message.text }}</iv-bubble-content>
                </iv-bubble>
              </iv-message-content>
            </iv-message>
          }
          @if (!open()) {
            <button ivButton type="button" variant="outline" size="sm" class="self-start" (click)="open.set(true)">Open {{ artifact.name }}</button>
          }
        </div>
        <form ivPromptInput (send)="send($event)">
          <textarea ivPromptInputTextarea placeholder="Ask for a change" aria-label="Message Acme Assistant"></textarea>
          <iv-prompt-input-toolbar><iv-prompt-input-tools /><button ivPromptInputSubmit></button></iv-prompt-input-toolbar>
        </form>
      </main>
      @if (open()) {
        <aside class="flex max-h-1/2 min-h-0 min-w-0 shrink-0 flex-col gap-3 border-t p-4 @3xl:max-h-none @3xl:flex-1 @3xl:shrink @3xl:border-t-0 @3xl:border-l" [attr.aria-label]="artifact.name">
          <div class="flex items-center gap-2">
            <h2 class="me-auto truncate font-mono text-sm font-medium">{{ artifact.name }}</h2>
            <button ivCodeBlockCopyButton size="icon-sm" [value]="artifact.code"></button>
            <button ivButton type="button" variant="ghost" size="sm" (click)="open.set(false)">Close</button>
          </div>
          <iv-code-block class="min-h-0 overflow-auto">
            <pre ivCodeBlockContent [code]="artifact.code" [language]="artifact.language"></pre>
          </iv-code-block>
        </aside>
      }
    </div>
  `,
})
export class Chat03 {
  protected readonly artifact = artifact
  protected readonly messages = signal(messages)
  protected readonly open = signal(true)

  protected send({ text }: PromptInputMessage): void {
    // Add the message, then call your model and update the artifact.
    this.messages.update((list) => [...list, { role: 'user', text }])
  }
}

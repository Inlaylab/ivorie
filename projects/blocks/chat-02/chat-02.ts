import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core'
import { IV_MESSAGE_SCROLLER_IMPORTS } from '@inlaylab/ivorie/message-scroller'
import { IV_PROMPT_INPUT_IMPORTS, PromptInputMessage, PromptInputStatus } from '@inlaylab/ivorie/prompt-input'
import { ChatMessageView } from './components/chat-message'
import { ChatMessage, messages, sampleReply, title } from './data'

export const meta = {
  title: 'Chat 02',
  description: 'A chat thread: messages that follow a streaming reply, Markdown replies, and a message field with Send and Stop.',
  category: 'ai',
  tags: ['chat', 'messages', 'prompt'],
}

/** A chat thread. `reply()` streams a canned answer: replace it with your model's stream. */
@Component({
  selector: 'app-chat-02',
  imports: [IV_MESSAGE_SCROLLER_IMPORTS, IV_PROMPT_INPUT_IMPORTS, ChatMessageView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex h-svh w-full flex-col' },
  template: `
    <header class="flex h-14 shrink-0 items-center border-b px-4">
      <h1 class="truncate text-sm font-medium">{{ title }}</h1>
    </header>
    <iv-message-scroller autoScroll class="min-h-0 flex-1">
      <iv-message-scroller-viewport>
        <iv-message-scroller-content class="mx-auto w-full max-w-3xl gap-6 px-4 py-6">
          @for (message of messages(); track message.id) {
            <iv-message-scroller-item [messageId]="message.id" [scrollAnchor]="message.role === 'user'">
              <app-chat-02-message [message]="message" [streaming]="status() === 'streaming' && $last" />
            </iv-message-scroller-item>
          }
          @if (status() === 'submitted') {
            <p class="text-muted-foreground text-sm">Thinking…</p>
          }
        </iv-message-scroller-content>
      </iv-message-scroller-viewport>
      <button ivMessageScrollerButton></button>
    </iv-message-scroller>
    <div class="mx-auto w-full max-w-3xl shrink-0 px-4 pb-4">
      <form ivPromptInput [status]="status()" (send)="send($event)" (stop)="stop()">
        <iv-prompt-input-attachments />
        <textarea ivPromptInputTextarea placeholder="Reply to Acme Assistant" aria-label="Message Acme Assistant"></textarea>
        <iv-prompt-input-toolbar>
          <iv-prompt-input-tools>
            <button ivPromptInputAttach></button>
          </iv-prompt-input-tools>
          <button ivPromptInputSubmit></button>
        </iv-prompt-input-toolbar>
      </form>
      <p class="text-muted-foreground mt-2 text-center text-xs">Acme Assistant can be wrong. Check important answers.</p>
    </div>
  `,
})
export class Chat02 {
  protected readonly title = title
  protected readonly messages = signal<ChatMessage[]>(messages)
  protected readonly status = signal<PromptInputStatus>('ready')
  private timer: ReturnType<typeof setTimeout> | undefined
  private count = 0

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer))
  }

  protected send({ text }: PromptInputMessage): void {
    this.add({ id: this.nextId(), role: 'user', text })
    this.status.set('submitted')
    this.timer = setTimeout(() => this.reply(), 600)
  }

  protected stop(): void {
    clearTimeout(this.timer)
    this.status.set('ready')
  }

  /** Stands in for your model: streams `sampleReply` a few characters at a time. */
  private reply(): void {
    const id = this.nextId()
    this.add({ id, role: 'assistant', text: '' })
    this.status.set('streaming')
    const step = (at: number) => {
      this.messages.update((list) => list.map((m) => (m.id === id ? { ...m, text: sampleReply.slice(0, at) } : m)))
      if (at < sampleReply.length) this.timer = setTimeout(() => step(at + 6), 30)
      else this.status.set('ready')
    }
    step(6)
  }

  // Your API's ids replace these. Not crypto.randomUUID: it is missing on plain-HTTP pages.
  private nextId(): string {
    return `local-${++this.count}`
  }

  private add(message: ChatMessage): void {
    this.messages.update((list) => [...list, message])
  }
}

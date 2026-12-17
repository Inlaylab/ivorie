import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { lucideFileCode, lucideX } from '@ng-icons/lucide';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_CODE_BLOCK_IMPORTS } from '@inlaylab/ivorie/code-block';
import { IV_MESSAGE_SCROLLER_IMPORTS } from '@inlaylab/ivorie/message-scroller';
import { IvModel, IvModelPicker } from '@inlaylab/ivorie/model-picker';
import { IV_PROMPT_INPUT_IMPORTS, PromptInputMessage } from '@inlaylab/ivorie/prompt-input';
import { IvSeparator } from '@inlaylab/ivorie/separator';
import { IvShimmer } from '@inlaylab/ivorie/shimmer';
import { IV_SIDEBAR_IMPORTS } from '@inlaylab/ivorie/sidebar';
import { IV_SUGGESTIONS_IMPORTS } from '@inlaylab/ivorie/suggestions';
import { Artifact } from './chat-client';
import { ChatStore } from './chat-store';
import { MessageView } from './message-view';
import { ThreadList } from './thread-list';

/** Your models. `id` is what `ChatClient.stream` receives. */
const MODELS: IvModel[] = [
  { id: 'fast', name: 'Fast', description: 'Short answers' },
  { id: 'thorough', name: 'Thorough', description: 'Longer reasoning' },
];

/** Starter prompts on a new chat. A pick fills the composer. */
const SUGGESTIONS = ['Why is the orders page slow?', 'Draft release notes for 2.5', 'Explain this stack trace', 'Write a SQL migration'];

/** The whole app: threads, the open thread with its composer, and the artifact panel. */
@Component({
  selector: 'app-chat-page',
  imports: [
    NgTemplateOutlet,
    NgIcon,
    IvButton,
    IV_CODE_BLOCK_IMPORTS,
    IV_MESSAGE_SCROLLER_IMPORTS,
    IvModelPicker,
    IV_PROMPT_INPUT_IMPORTS,
    IvSeparator,
    IvShimmer,
    IV_SIDEBAR_IMPORTS,
    IV_SUGGESTIONS_IMPORTS,
    MessageView,
    ThreadList,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <iv-sidebar-provider class="h-svh min-h-0" style="--sidebar-width: 16rem">
      <app-thread-list />
      <main ivSidebarInset class="@container min-h-0 overflow-hidden">
        <div class="flex min-h-0 flex-1">
          <div class="flex min-h-0 min-w-0 flex-1 flex-col">
            <header class="flex h-14 shrink-0 items-center gap-2 px-3">
              <iv-sidebar-trigger />
              <iv-separator orientation="vertical" class="mx-1 data-vertical:h-4 data-vertical:self-auto" />
              <iv-model-picker class="w-36" [models]="models" [value]="model()" (valueChange)="pickModel($event)" />
              <h1 class="text-muted-foreground ms-auto min-w-0 truncate text-sm @max-2xl:sr-only">{{ title() }}</h1>
            </header>

            @if (thread(); as t) {
              <iv-message-scroller autoScroll class="min-h-0 flex-1">
                <iv-message-scroller-viewport>
                  <iv-message-scroller-content class="mx-auto w-full max-w-3xl gap-8 px-4 pt-4 pb-8">
                    @for (message of t.messages; track message.id) {
                      <iv-message-scroller-item [messageId]="message.id" [scrollAnchor]="message.role === 'user'">
                        <app-message [message]="message" [streaming]="status() === 'streaming' && $last" (decide)="decide(message.id, $event)">
                          @if (message.artifact; as file) {
                            <button
                              type="button"
                              class="bg-card hover:bg-muted focus-visible:ring-ring/50 flex w-full max-w-xs items-center gap-3 rounded-xl border p-2.5 text-left transition-colors outline-none focus-visible:ring-3"
                              (click)="artifact.set(file)"
                            >
                              <span class="bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
                                <ng-icon [svg]="icons.file" size="18" />
                              </span>
                              <span class="flex min-w-0 flex-col">
                                <span class="truncate text-sm font-medium"><span class="sr-only">Open</span> {{ file.name }}&ngsp;</span>
                                <span class="text-muted-foreground text-xs">{{ file.language }} file</span>
                              </span>
                            </button>
                          }
                        </app-message>
                      </iv-message-scroller-item>
                    }
                    @if (status() === 'submitted') {
                      <iv-shimmer class="text-muted-foreground text-sm" role="status">Thinking…</iv-shimmer>
                    }
                    @if (status() === 'error') {
                      <p class="text-destructive text-sm" role="alert">The reply failed. Send your message again.</p>
                    }
                  </iv-message-scroller-content>
                </iv-message-scroller-viewport>
                <button ivMessageScrollerButton></button>
              </iv-message-scroller>
              <div class="mx-auto w-full max-w-3xl shrink-0 px-4 pb-3">
                <ng-container [ngTemplateOutlet]="composer" />
                <p class="text-muted-foreground mt-2 text-center text-xs">Replies come from a mock model. Connect yours in chat-client.ts.</p>
              </div>
            } @else {
              <div class="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-4 pb-[10vh]">
                @if (id()) {
                  <h2 class="text-xl font-semibold tracking-tight">This chat is not here any more</h2>
                  <p class="text-muted-foreground text-sm">Start a new one below.</p>
                } @else {
                  <h2 class="text-center text-2xl font-semibold tracking-tight text-balance @lg:text-3xl">What are you working on?</h2>
                }
                <div class="w-full max-w-2xl">
                  <ng-container [ngTemplateOutlet]="composer" />
                </div>
                <!-- One prompt a row on a phone: the row count, and so the composer, stays put when the font loads. -->
                <iv-suggestions label="Starter prompts" class="w-full max-w-2xl flex-col items-center justify-center gap-2 overflow-visible scroll-fade-none @lg:flex-row @lg:flex-wrap" (pick)="draft.set($event)">
                  @for (s of suggestions; track s) {
                    <button ivSuggestion [value]="s">{{ s }}</button>
                  }
                </iv-suggestions>
              </div>
            }
          </div>

          @if (artifact(); as file) {
            <aside
              class="bg-background absolute inset-0 z-20 flex min-h-0 flex-col overflow-hidden @4xl:static @4xl:w-96 @4xl:shrink-0 @4xl:border-l @6xl:w-[26rem]"
              [attr.aria-label]="file.name"
            >
              <div class="flex h-14 shrink-0 items-center gap-2 border-b px-4">
                <ng-icon [svg]="icons.file" size="16" class="text-muted-foreground" />
                <h2 class="min-w-0 truncate text-sm font-medium">{{ file.name }}</h2>
                <span class="text-muted-foreground bg-muted rounded-md px-1.5 py-0.5 text-xs">{{ file.language }}</span>
                <span class="ms-auto flex items-center gap-1">
                  <button ivCodeBlockCopyButton size="icon-sm" [value]="file.code"></button>
                  <button ivButton type="button" variant="ghost" size="icon-sm" aria-label="Close" (click)="artifact.set(null)">
                    <ng-icon [svg]="icons.close" size="16" />
                  </button>
                </span>
              </div>
              <iv-code-block class="m-4 min-h-0 w-auto min-w-0 overflow-auto">
                <pre ivCodeBlockContent [code]="file.code" [language]="file.language"></pre>
              </iv-code-block>
            </aside>
          }
        </div>
      </main>
    </iv-sidebar-provider>

    <ng-template #composer>
      <form ivPromptInput [status]="status()" [(value)]="draft" (send)="send($event)" (stop)="stop()">
        <iv-prompt-input-attachments />
        <textarea ivPromptInputTextarea placeholder="Ask anything" aria-label="Message"></textarea>
        <iv-prompt-input-toolbar>
          <iv-prompt-input-tools>
            <button ivPromptInputAttach></button>
          </iv-prompt-input-tools>
          <button ivPromptInputSubmit></button>
        </iv-prompt-input-toolbar>
      </form>
    </ng-template>
  `,
})
export class ChatPage {
  /** From the route; undefined on a new chat. */
  readonly id = input<string>();

  protected readonly store = inject(ChatStore);
  private readonly router = inject(Router);
  protected readonly models = MODELS;
  protected readonly suggestions = SUGGESTIONS;
  protected readonly icons = { file: lucideFileCode, close: lucideX };
  protected readonly model = signal(MODELS[0].id);
  protected readonly draft = signal('');
  protected readonly thread = computed(() => this.store.thread(this.id()));
  protected readonly title = computed(() => this.thread()?.title ?? (this.id() ? 'Chat not found' : 'New chat'));
  protected readonly status = computed(() => this.thread()?.status ?? 'ready');
  /** Closes when another thread opens. */
  protected readonly artifact = linkedSignal<string | undefined, Artifact | null>({ source: this.id, computation: () => null });

  protected pickModel(model: string | null): void {
    if (model) this.model.set(model);
  }

  protected send({ text, files }: PromptInputMessage): void {
    const id = this.store.send(this.id(), text, files.map((f) => f.name), this.model());
    if (id !== this.id()) void this.router.navigate(['/c', id]);
  }

  protected stop(): void {
    this.store.stop(this.id()!);
  }

  protected decide(messageId: string, { tool, approved }: { tool: number; approved: boolean }): void {
    this.store.decide(this.id()!, messageId, tool, approved, this.model());
  }
}

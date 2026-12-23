import { ChangeDetectionStrategy, Component, DOCUMENT, ElementRef, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { IV_COMMAND_IMPORTS } from '@inlaylab/ivorie/command';
import { SEARCH } from '../../generated/search';
import { SITE } from '../app.routes';

/** Chats that take a first message in `?q=`. */
const CHATS = [
  { name: 'Claude', url: 'https://claude.ai/new' },
  { name: 'ChatGPT', url: 'https://chatgpt.com/' },
];

/** The docs search: a native dialog around iv-command. The header loads it on first open. */
@Component({
  selector: 'docs-search-dialog',
  imports: [IV_COMMAND_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #dialog
      aria-label="Search the docs"
      class="docs-chrome bg-popover text-popover-foreground backdrop:bg-black/50 m-auto mt-[12vh] w-[min(36rem,calc(100vw-2rem))] rounded-lg border p-0 shadow-2xl"
      (click)="backdrop($event)"
    >
      <iv-command [(search)]="query">
        <iv-command-input placeholder="Search the docs, or ask a question" />
        <iv-command-list class="max-h-[60vh]">
          <iv-command-empty>Nothing found.</iv-command-empty>
          @for (group of groups; track group.heading) {
            <iv-command-group [heading]="group.heading">
              @for (item of group.items; track item.url) {
                <iv-command-item class="max-md:min-h-11" [value]="item.title" [keywords]="item.keywords" (select)="go(item.url)">
                  <span data-testid="result" class="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-baseline sm:gap-2">
                    <span class="shrink-0">{{ item.title }}</span>
                    <span class="text-muted-foreground min-w-0 truncate text-xs">{{ item.description }}</span>
                  </span>
                </iv-command-item>
              }
            </iv-command-group>
          }
          <!-- The question goes to a chat with the site's llms.txt. Its value holds the query, so it always matches. -->
          @if (question()) {
            <iv-command-group heading="Ask AI">
              @for (chat of chats; track chat.name) {
                <iv-command-item data-testid="ask-ai" class="max-md:min-h-11" [value]="question()" (select)="ask(chat.url)">Ask {{ chat.name }}: {{ question() }}</iv-command-item>
              }
            </iv-command-group>
          }
        </iv-command-list>
      </iv-command>
    </dialog>
  `,
})
export class SearchDialog {
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  protected readonly chats = CHATS;
  protected readonly query = signal('');
  protected readonly question = computed(() => this.query().trim());
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly groups = ['Components', 'Blocks', 'Guides'].map((heading) => ({
    heading,
    items: SEARCH.filter((i) => i.group === heading),
  }));

  constructor() {
    afterNextRender(() => this.open());
  }

  open(): void {
    const dialog = this.dialog().nativeElement;
    if (dialog.open) return;
    // A test DOM has no showModal.
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    dialog.querySelector('input')?.focus();
  }

  protected close(): void {
    const dialog = this.dialog().nativeElement;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  /** A click on the dialog itself, not its content, is a click on the backdrop. */
  protected backdrop(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.close();
  }

  protected ask(chat: string): void {
    const q = encodeURIComponent(`Read ${SITE}llms.txt, then answer this about Ivorie: ${this.question()}`);
    this.doc.defaultView?.open(`${chat}?q=${q}`, '_blank', 'noopener');
  }

  protected go(url: string): void {
    this.close();
    void this.router.navigateByUrl(url);
  }
}

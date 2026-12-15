import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvTextarea } from '@inlaylab/ivorie/input';
import { DashboardApi } from './api';

/** The mail list beside the open mail. On a phone the mail replaces the list. */
@Component({
  selector: 'app-inbox-page',
  imports: [DatePipe, IvButton, IvTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-4' },
  template: `
    <h1 class="cn-font-heading text-2xl font-semibold">Inbox</h1>
    <div class="grid min-h-96 overflow-hidden rounded-lg border @3xl:grid-cols-[20rem_1fr]">
      <ul class="divide-y @3xl:block @3xl:border-e" [class.hidden]="open()">
        @for (mail of api.mail(); track mail.id) {
          <li>
            <button
              type="button"
              class="hover:bg-muted aria-[current=true]:bg-muted focus-visible:ring-ring/50 flex w-full flex-col gap-1 px-4 py-3 text-start text-sm outline-none focus-visible:ring-3 focus-visible:ring-inset"
              [attr.data-mail]="mail.id"
              [attr.aria-current]="mail.id === open()?.id ? 'true' : null"
              (click)="show(mail.id)"
            >
              <span class="flex w-full items-center gap-2">
                @if (mail.unread) {
                  <span class="bg-primary size-2 shrink-0 rounded-full" aria-hidden="true"></span>
                  <span class="sr-only">Unread.</span>
                }
                <span class="min-w-0 flex-1 truncate" [class.font-semibold]="mail.unread">{{ mail.from }}</span>
                <time class="text-muted-foreground shrink-0 text-xs" [attr.datetime]="mail.date">{{ mail.date | date: 'd MMM' }}</time>
              </span>
              <span class="w-full truncate">{{ mail.subject }}</span>
            </button>
          </li>
        }
      </ul>
      @if (open(); as mail) {
        <section class="flex min-w-0 flex-col" [attr.aria-label]="mail.subject">
          <header class="border-b p-4">
            <button ivButton type="button" variant="outline" class="mb-3 min-h-11 @3xl:hidden" (click)="back()">Back to the inbox</button>
            <h2 #subject tabindex="-1" class="font-medium outline-none">{{ mail.subject }}</h2>
            <p class="text-muted-foreground text-sm">{{ mail.from }}</p>
          </header>
          <div class="flex flex-1 flex-col gap-4 p-4 text-sm">
            <p>{{ mail.body }}</p>
            @for (reply of mail.replies; track $index) {
              <div class="bg-muted rounded-lg p-3">
                <p class="font-medium">You</p>
                <p class="break-words whitespace-pre-line">{{ reply }}</p>
              </div>
            }
          </div>
          <form class="flex flex-col items-end gap-2 border-t p-4" (submit)="$event.preventDefault(); send(mail.id)">
            <label class="sr-only" for="reply">Reply to {{ mail.from }}</label>
            <textarea #box ivTextarea id="reply" rows="3" placeholder="Write a reply" [value]="draft()" (input)="write(box.value)"></textarea>
            <button ivButton type="submit" class="pointer-coarse:h-11" [disabled]="!draft().trim()">Send reply</button>
          </form>
        </section>
      } @else {
        <p class="text-muted-foreground hidden items-center justify-center p-6 text-sm @3xl:flex">Pick a mail to read it.</p>
      }
    </div>
  `,
})
export default class InboxPage {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly subject = viewChild<ElementRef<HTMLElement>>('subject');
  private readonly box = viewChild<ElementRef<HTMLTextAreaElement>>('box');
  private readonly openId = signal('');
  /** One draft per mail, so switching loses nothing. */
  private readonly drafts = signal<Record<string, string>>({});

  protected readonly api = inject(DashboardApi);
  protected readonly open = computed(() => this.api.mail().find((m) => m.id === this.openId()));
  protected readonly draft = computed(() => this.drafts()[this.openId()] ?? '');

  protected show(id: string): void {
    this.openId.set(id);
    this.api.read(id);
    // On a phone the list is gone now: move focus to the mail.
    afterNextRender(() => this.subject()?.nativeElement.focus(), { injector: this.injector });
  }

  protected back(): void {
    const id = this.openId();
    this.openId.set('');
    afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>(`[data-mail="${id}"]`)?.focus(), { injector: this.injector });
  }

  protected write(text: string): void {
    this.drafts.update((all) => ({ ...all, [this.openId()]: text }));
  }

  protected send(id: string): void {
    const text = this.draft().trim();
    if (!text) return;
    this.api.reply(id, text);
    this.write('');
    // The send button disables itself.
    this.box()?.nativeElement.focus();
  }
}

import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, inject, signal, viewChild } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IvTextarea } from '@inlaylab/ivorie/input'
import { me, threads } from './data'

export const meta = {
  title: 'Inbox 01',
  description: 'A team inbox: threads with unread state beside the open conversation and a reply box. On a phone the thread replaces the list.',
  category: 'inbox',
  tags: ['messages', 'list-detail', 'reply'],
}

/** The inbox. Replace the data with your threads. */
@Component({
  selector: 'app-inbox-01',
  imports: [IvButton, IvIcon, IvTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container/main block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-5xl flex-col gap-4">
      <header class="flex flex-wrap items-baseline justify-between gap-2">
        <h1 class="text-xl font-semibold">Inbox</h1>
        <p class="text-muted-foreground text-sm" data-testid="unread" role="status">{{ unread() }} unread</p>
      </header>
      <div class="bg-card text-card-foreground grid grid-cols-1 overflow-hidden rounded-xl border @2xl/main:min-h-112 @2xl/main:grid-cols-[18rem_1fr]">
        <ul data-list class="flex min-w-0 flex-col divide-y @2xl/main:flex @2xl/main:border-r" [class.hidden]="selected()" aria-label="Threads">
          @for (t of items(); track t.id) {
            <li>
              <button
                type="button"
                class="hover:bg-muted aria-[current=true]:bg-muted focus-visible:ring-ring/50 flex min-h-11 w-full flex-col gap-1 px-4 py-3 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-inset"
                [attr.data-thread]="t.id"
                [attr.aria-current]="t.id === selected()?.id ? 'true' : null"
                (click)="open(t.id)"
              >
                <span class="flex w-full items-center gap-2 text-sm">
                  @if (t.unread) {
                    <span class="bg-primary size-2 shrink-0 rounded-full" aria-hidden="true"></span>
                    <span class="sr-only">Unread.</span>
                  }
                  <span class="min-w-0 flex-1 truncate" [class.font-semibold]="t.unread">{{ t.messages[t.messages.length - 1].from }}</span>
                  <span class="text-muted-foreground shrink-0 text-xs">{{ t.messages[t.messages.length - 1].time }}</span>
                </span>
                <span class="w-full truncate text-sm" [class.font-medium]="t.unread">{{ t.subject }}</span>
                <span class="text-muted-foreground w-full truncate text-xs">{{ t.messages[t.messages.length - 1].text }}</span>
              </button>
            </li>
          }
        </ul>
        @if (selected(); as thread) {
          <section class="flex min-w-0 flex-col" [attr.aria-label]="thread.subject">
            <div class="flex flex-wrap items-center gap-2 border-b p-3">
              <button ivButton variant="ghost" size="sm" class="min-h-11 @2xl/main:hidden" data-back (click)="back()">
                <svg ivIcon="chevron-left" aria-hidden="true"></svg>
                Inbox
              </button>
              <h2 #heading tabindex="-1" class="order-last w-full text-base font-medium outline-none @2xl/main:order-none @2xl/main:w-auto @2xl/main:flex-1">{{ thread.subject }}</h2>
              <button ivButton variant="outline" size="sm" class="ml-auto" data-mark-unread (click)="setUnread(thread.id, true); back()">Mark unread</button>
            </div>
            <ol class="flex flex-1 flex-col gap-4 p-4">
              @for (m of thread.messages; track $index) {
                <li data-message class="flex flex-col gap-1 text-sm">
                  <span class="flex items-baseline gap-2">
                    <span class="font-medium">{{ m.from }}</span>
                    <span class="text-muted-foreground text-xs">{{ m.time }}</span>
                  </span>
                  <p class="break-words whitespace-pre-line">{{ m.text }}</p>
                </li>
              }
            </ol>
            <form class="flex flex-col items-end gap-2 border-t p-3" (submit)="$event.preventDefault(); send()">
              <label class="sr-only" for="inbox-01-reply">Reply to {{ thread.subject }}</label>
              <textarea #reply ivTextarea id="inbox-01-reply" rows="3" placeholder="Write a reply" [value]="draft()" (input)="write(reply.value)"></textarea>
              <button ivButton type="submit" class="min-h-11 @2xl/main:min-h-0" data-send [disabled]="!draft().trim()">Send reply</button>
            </form>
          </section>
        } @else {
          <p class="text-muted-foreground hidden items-center justify-center p-6 text-sm @2xl/main:flex">Pick a thread to read it.</p>
        }
      </div>
    </div>
  `,
})
export class Inbox01 {
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef)
  private readonly injector = inject(Injector)
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading')
  private readonly box = viewChild<ElementRef<HTMLTextAreaElement>>('reply')

  protected readonly items = signal(threads)
  private readonly selectedId = signal<string | null>(null)
  /** One draft per thread, so switching threads loses nothing. */
  private readonly drafts = signal<Record<string, string>>({})

  protected readonly selected = computed(() => this.items().find((t) => t.id === this.selectedId()))
  protected readonly unread = computed(() => this.items().filter((t) => t.unread).length)
  protected readonly draft = computed(() => this.drafts()[this.selectedId() ?? ''] ?? '')

  protected open(id: string): void {
    this.selectedId.set(id)
    this.setUnread(id, false)
    // On a phone the list is gone now: move focus to the thread.
    afterNextRender(() => this.heading()?.nativeElement.focus(), { injector: this.injector })
  }

  protected back(): void {
    const id = this.selectedId()
    this.selectedId.set(null)
    afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>(`[data-thread="${id}"]`)?.focus(), { injector: this.injector })
  }

  protected setUnread(id: string, unread: boolean): void {
    this.items.update((all) => all.map((t) => (t.id === id ? { ...t, unread } : t)))
  }

  protected write(text: string): void {
    this.drafts.update((all) => ({ ...all, [this.selectedId()!]: text }))
  }

  /** Send the reply to your server here. */
  protected send(): void {
    const id = this.selectedId()
    const text = this.draft().trim()
    if (!id || !text) return
    // The send button disables itself: keep focus in the reply box.
    this.box()?.nativeElement.focus()
    this.items.update((all) => all.map((t) => (t.id === id ? { ...t, messages: [...t.messages, { from: me, time: 'Just now', text }] } : t)))
    this.write('')
  }
}

import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_POPOVER_IMPORTS } from '@inlaylab/ivorie/popover'
import { IV_TABS_IMPORTS } from '@inlaylab/ivorie/tabs'
import { notifications } from './data'

export const meta = {
  title: 'Inbox 02',
  description: 'A header bell that opens notifications in a popover, with an unread count, mark all read, and tabs for unread and mentions.',
  category: 'inbox',
  tags: ['notifications', 'popover', 'tabs'],
}

/** The header with its notification bell. Replace the data with your feed. */
@Component({
  selector: 'app-inbox-02',
  imports: [IvButton, IV_POPOVER_IMPORTS, IV_TABS_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block w-full' },
  template: `
    <header class="flex items-center justify-between gap-4 border-b px-4 py-2">
      <h1 class="text-base font-semibold">Acme console</h1>
      <iv-popover>
        <button ivButton ivPopoverTrigger variant="ghost" size="icon" class="relative size-11" data-bell [attr.aria-label]="'Notifications, ' + unread() + ' unread'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-5" aria-hidden="true">
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.300 21a1.940 1.940 0 0 0 3.400 0" />
          </svg>
          @if (unread()) {
            <span class="bg-primary text-primary-foreground absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[0.625rem] leading-none tabular-nums" aria-hidden="true">{{ unread() }}</span>
          }
        </button>
        <iv-popover-content align="end" class="flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2 p-2">
          <div class="flex items-center justify-between gap-2 pl-2">
            <iv-popover-title class="font-medium">Notifications</iv-popover-title>
            <button ivButton variant="ghost" size="sm" data-read-all (click)="readAll()">Mark all read</button>
          </div>
          <iv-tabs defaultValue="all">
            <iv-tabs-list class="w-full" aria-label="Filter notifications">
              @for (tab of tabs(); track tab.id) {
                <iv-tabs-trigger [value]="tab.id">{{ tab.label }}</iv-tabs-trigger>
              }
            </iv-tabs-list>
            @for (tab of tabs(); track tab.id) {
              <iv-tabs-content [value]="tab.id">
                <ul class="flex max-h-80 flex-col overflow-y-auto">
                  @for (n of tab.items; track n.id) {
                    <li>
                      <button
                        type="button"
                        data-notification
                        class="hover:bg-muted focus-visible:ring-ring/50 flex min-h-11 w-full items-start gap-2 rounded-md p-2 text-left text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-inset"
                        (click)="read($event, n.id, tab.id)"
                      >
                        <span class="mt-1.5 size-2 shrink-0 rounded-full" [class.bg-primary]="n.unread" aria-hidden="true"></span>
                        <span class="min-w-0 flex-1">
                          @if (n.unread) {
                            <span class="sr-only">Unread.</span>
                          }
                          <span class="block" [class.font-medium]="n.unread">{{ n.text }}</span>
                          <span class="text-muted-foreground block text-xs">{{ n.time }}</span>
                        </span>
                      </button>
                    </li>
                  } @empty {
                    <li class="text-muted-foreground p-4 text-center text-sm">You are all caught up.</li>
                  }
                </ul>
              </iv-tabs-content>
            }
          </iv-tabs>
        </iv-popover-content>
      </iv-popover>
    </header>
  `,
})
export class Inbox02 {
  private readonly items = signal(notifications)
  protected readonly unread = computed(() => this.items().filter((n) => n.unread).length)
  protected readonly tabs = computed(() => [
    { id: 'all', label: 'All', items: this.items() },
    { id: 'unread', label: 'Unread', items: this.items().filter((n) => n.unread) },
    { id: 'mentions', label: 'Mentions', items: this.items().filter((n) => n.mention) },
  ])

  /** Open what the notification points at here. */
  protected read(event: Event, id: number, tab: string): void {
    // The row leaves the unread tab: keep focus in the popover, so Escape still closes it.
    if (tab === 'unread') (event.currentTarget as HTMLElement).closest<HTMLElement>('[role="tabpanel"]')?.focus()
    this.items.update((all) => all.map((n) => (n.id === id ? { ...n, unread: false } : n)))
  }

  protected readAll(): void {
    this.items.update((all) => all.map((n) => ({ ...n, unread: false })))
  }
}

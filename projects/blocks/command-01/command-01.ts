import { ChangeDetectionStrategy, Component, DestroyRef, TemplateRef, computed, inject, signal, viewChild } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_COMMAND_IMPORTS } from '@inlaylab/ivorie/command'
import { IvDialog, type IvDialogRef } from '@inlaylab/ivorie/dialog'
import { IvHotkeyKeys, IvHotkeys } from '@inlaylab/ivorie/hotkeys'
import { type Command, commands, recentIds } from './data'

export const meta = {
  title: 'Command 01',
  description: 'A global command palette in a dialog, opened with mod+k, with grouped pages and actions and the recent ones on top.',
  category: 'command',
  tags: ['palette', 'hotkeys', 'search'],
}

/** The page with its palette. Replace the data with your pages and actions. */
@Component({
  selector: 'app-command-01',
  imports: [IvButton, IV_COMMAND_IMPORTS, IvHotkeyKeys],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container/main block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-3xl flex-col gap-4">
      <header class="flex flex-wrap items-center justify-between gap-4">
        <h1 class="text-xl font-semibold">{{ page() }}</h1>
        <button ivButton variant="outline" class="min-h-11 gap-3 @lg/main:min-h-0" data-open aria-haspopup="dialog" (click)="toggle()">
          Search commands
          <iv-hotkey-keys combo="mod+k" />
        </button>
      </header>
      <p class="text-muted-foreground text-sm">Open a page or run an action from anywhere in Acme.</p>
      <p role="status" class="min-h-5 text-sm">{{ ran() }}</p>
    </div>
    <ng-template #palette>
      <iv-command [(search)]="search">
        <iv-command-input placeholder="Search pages and actions" aria-label="Search pages and actions" />
        <iv-command-list aria-label="Commands">
          <iv-command-empty>No page or action matches.</iv-command-empty>
          @for (group of groups(); track group.name) {
            <iv-command-group [heading]="group.name">
              @for (c of group.commands; track c.id) {
                <iv-command-item class="min-h-11" [value]="c.label" [keywords]="c.keywords" (select)="run(c)">{{ c.label }}</iv-command-item>
              }
            </iv-command-group>
          }
        </iv-command-list>
      </iv-command>
    </ng-template>
  `,
})
export class Command01 {
  private readonly dialog = inject(IvDialog)
  private readonly palette = viewChild.required<TemplateRef<unknown>>('palette')
  private ref?: IvDialogRef

  protected readonly search = signal('')
  protected readonly page = signal('Overview')
  protected readonly ran = signal('')
  private readonly recent = signal(recentIds)

  protected readonly groups = computed(() => {
    // While searching, recent items would only show twice.
    const recent = this.search().trim() ? [] : this.recent().map((id) => commands.find((c) => c.id === id)!)
    return [
      { name: 'Recent', commands: recent },
      { name: 'Go to', commands: commands.filter((c) => c.group === 'Go to') },
      { name: 'Actions', commands: commands.filter((c) => c.group === 'Actions') },
    ].filter((g) => g.commands.length)
  })

  constructor() {
    const remove = inject(IvHotkeys).add('mod+k', () => this.toggle(), { description: 'Open the command palette', inInputs: true })
    inject(DestroyRef).onDestroy(() => {
      remove()
      this.ref?.close()
    })
  }

  protected toggle(): void {
    if (this.ref && !this.ref.closed()) return this.ref.close()
    this.search.set('')
    this.ref = this.dialog.open(this.palette(), { ariaLabel: 'Command palette', showCloseButton: false })
  }

  /** Navigate or run the action here. */
  protected run(command: Command): void {
    this.ref?.close()
    this.recent.update((ids) => [command.id, ...ids.filter((id) => id !== command.id)].slice(0, 3))
    if (command.group === 'Go to') this.page.set(command.label)
    this.ran.set(command.group === 'Go to' ? '' : `Started: ${command.label}`)
  }
}

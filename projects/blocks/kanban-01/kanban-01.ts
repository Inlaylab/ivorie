import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { IV_AVATAR_IMPORTS } from '@inlaylab/ivorie/avatar'
import { IvBadge } from '@inlaylab/ivorie/badge'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IvKanban, IvKanbanColumn } from '@inlaylab/ivorie/kanban'
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select'
import { Issue, board, people } from './data'

export const meta = {
  title: 'Kanban 01',
  description: 'An issue board: drag or move cards by keyboard, add a card, assignee avatars.',
  category: 'boards',
  tags: ['kanban', 'issues', 'drag'],
}

/** The issue board. Replace the data and save moves from `(columnsChange)`. */
@Component({
  selector: 'app-kanban-01',
  imports: [IV_AVATAR_IMPORTS, IvBadge, IvButton, IV_INPUT_IMPORTS, IvKanban, IV_NATIVE_SELECT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full p-4 md:p-6' },
  template: `
    <div class="flex min-w-0 flex-col gap-4">
      <header class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-xl font-semibold">Platform issues</h2>
          <p class="text-muted-foreground text-sm">Sprint ending Nov 27.</p>
        </div>
        <form class="flex w-full flex-wrap items-end gap-2 @2xl:w-auto" (submit)="$event.preventDefault(); add(title)">
          <div class="flex min-w-48 flex-1 flex-col gap-1">
            <label ivLabel for="kanban-01-title">New card</label>
            <input #title ivInput id="kanban-01-title" class="pointer-coarse:h-11" placeholder="What needs doing?" autocomplete="off" />
          </div>
          <div class="flex flex-col gap-1">
            <label ivLabel for="kanban-01-assignee">Assignee</label>
            <iv-native-select>
              <select ivNativeSelect id="kanban-01-assignee" class="pointer-coarse:h-11" (change)="assignee.set($any($event.target).value)">
                @for (p of people; track p) {
                  <option ivNativeSelectOption [value]="p">{{ p }}</option>
                }
              </select>
            </iv-native-select>
          </div>
          <button ivButton type="submit" class="pointer-coarse:h-11">Add card</button>
        </form>
      </header>
      <iv-kanban aria-label="Platform issues board" [(columns)]="columns" [itemKey]="key" [itemLabel]="label">
        <ng-template let-card>
          <div class="flex flex-col gap-2">
            <p class="text-sm font-medium">{{ card.title }}</p>
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <iv-avatar size="sm" aria-hidden="true">
                <iv-avatar-fallback>{{ initials(card.assignee) }}</iv-avatar-fallback>
              </iv-avatar>
              <span>{{ card.assignee }}</span>
              <span class="text-muted-foreground ml-auto font-mono">ACM-{{ card.id }}</span>
              <iv-badge [variant]="card.label === 'Bug' ? 'destructive' : 'outline'">{{ card.label }}</iv-badge>
            </div>
          </div>
        </ng-template>
      </iv-kanban>
    </div>
  `,
})
export class Kanban01 {
  protected readonly people = people
  protected readonly columns = signal<IvKanbanColumn<Issue>[]>(board)
  protected readonly assignee = signal(people[0])

  protected readonly key = (issue: Issue) => issue.id
  protected readonly label = (issue: Issue) => issue.title

  protected initials(name: string): string {
    return name.split(' ').map((part) => part[0]).join('')
  }

  /** New cards go to the first column. */
  protected add(input: HTMLInputElement): void {
    const title = input.value.trim()
    if (!title) return input.focus()
    const id = Math.max(0, ...this.columns().flatMap((c) => c.items.map((i) => i.id))) + 1
    const card: Issue = { id, title, assignee: this.assignee(), label: 'Feature' }
    this.columns.update(([first, ...rest]) => [{ ...first, items: [...first.items, card] }, ...rest])
    input.value = ''
  }
}

import { LiveAnnouncer } from '@angular/cdk/a11y'
import { Directionality } from '@angular/cdk/bidi'
import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup, transferArrayItem } from '@angular/cdk/drag-drop'
import { CdkScrollable } from '@angular/cdk/scrolling'
import { NgTemplateOutlet } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  TemplateRef,
  afterNextRender,
  computed,
  contentChild,
  inject,
  input,
  model,
  output,
  signal,
  viewChildren,
} from '@angular/core'
import { IvIdGenerator, cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'

export interface IvKanbanColumn<T> {
  id: string
  title: string
  items: T[]
}

/** A finished move: the card, and the column id and position it left and reached. */
export interface IvKanbanMove<T> {
  item: T
  fromColumn: string
  toColumn: string
  fromIndex: number
  toIndex: number
}

/** Every text the board says. Positions start at 1. */
export interface IvKanbanMessages {
  handle: (label: string) => string
  count: (count: number) => string
  instructions: string
  picked: (label: string, column: string, position: number, total: number) => string
  moved: (label: string, column: string, position: number, total: number) => string
  dropped: (label: string, column: string, position: number, total: number) => string
  cancelled: (label: string, column: string, position: number, total: number) => string
}

const MESSAGES: IvKanbanMessages = {
  handle: (label) => `Move ${label}`,
  count: (count) => (count === 1 ? '1 card' : `${count} cards`),
  instructions:
    'Press Space or Enter to pick up. Up and down move in the column, left and right change column. Space or Enter drops, Escape cancels.',
  picked: (label, column, position, total) => `Picked up ${label}. ${column}, position ${position} of ${total}.`,
  moved: (label, column, position, total) => `${label} moved to ${column}, position ${position} of ${total}.`,
  dropped: (label, column, position, total) => `Dropped ${label} in ${column}, position ${position} of ${total}.`,
  cancelled: (label, column, position, total) =>
    `Move cancelled. ${label} is back in ${column}, position ${position} of ${total}.`,
}

interface Place {
  column: number
  index: number
}

/** Columns of cards. Drag a card with a pointer, or move it by keyboard from its handle. */
@Component({
  selector: 'iv-kanban',
  imports: [CdkDropListGroup, CdkDropList, CdkDrag, CdkScrollable, NgTemplateOutlet, IvIcon],
  host: { 'data-slot': 'kanban', class: 'contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span hidden [id]="id + '-hint'">{{ text().instructions }}</span>
    <div
      cdkDropListGroup
      cdkScrollable
      data-slot="kanban-board"
      role="group"
      tabindex="0"
      [attr.aria-label]="ariaLabel()"
      [class]="classes()"
    >
      @for (column of columns(); track column.id; let c = $index) {
        <div
          #columnEl
          role="group"
          data-slot="kanban-column"
          class="cn-kanban-column flex w-72 max-w-[85vw] shrink-0 flex-col"
          [attr.aria-labelledby]="id + '-title-' + c"
        >
          <h3 class="cn-kanban-header flex items-center justify-between gap-2" [id]="id + '-title-' + c">
            <span class="min-w-0 truncate">{{ column.title }}</span>
            <span data-slot="kanban-count" class="cn-kanban-count shrink-0 tabular-nums">
              <span aria-hidden="true">{{ column.items.length }}</span>
              <span class="sr-only">{{ text().count(column.items.length) }}</span>
            </span>
          </h3>
          <div
            cdkDropList
            role="list"
            class="cn-kanban-list flex min-h-24 flex-col"
            [cdkDropListData]="column.id"
            [attr.aria-labelledby]="id + '-title-' + c"
            (cdkDropListDropped)="drop($event)"
          >
            @for (item of column.items; track itemKey()(item); let i = $index) {
              <div
                cdkDrag
                cdkDragPreviewContainer="parent"
                role="listitem"
                data-slot="kanban-card"
                class="cn-kanban-card flex cursor-grab items-start gap-1 motion-safe:[&.cdk-drag-animating]:transition-transform motion-safe:[.cdk-drop-list-dragging>&:not(.cdk-drag-preview)]:transition-transform"
                [cdkDragStartDelay]="{ touch: 200, mouse: 0 }"
                [attr.data-grabbed]="isGrabbed(item) ? '' : null"
                (cdkDragStarted)="release()"
              >
                <div class="min-w-0 flex-1">
                  <ng-container *ngTemplateOutlet="template(); context: { $implicit: item, column: column }" />
                </div>
                <button
                  type="button"
                  data-slot="kanban-handle"
                  class="cn-kanban-handle grid size-7 shrink-0 cursor-grab place-items-center outline-none pointer-coarse:size-11 [&_svg]:size-4"
                  [attr.aria-label]="text().handle(itemLabel()(item))"
                  [attr.aria-describedby]="id + '-hint'"
                  [attr.aria-pressed]="isGrabbed(item)"
                  (click)="toggle($event, item, { column: c, index: i })"
                  (keydown)="keydown($event, { column: c, index: i })"
                  (blur)="blur()"
                >
                  <svg ivIcon="grip-vertical" aria-hidden="true"></svg>
                </button>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class IvKanban<T> {
  readonly columns = model.required<IvKanbanColumn<T>[]>()
  /** A stable value per card, unique on the whole board. */
  readonly itemKey = input.required<(item: T) => unknown>()
  /** The name of a card, for its handle and the announcements. */
  readonly itemLabel = input.required<(item: T) => string>()
  readonly messages = input<Partial<IvKanbanMessages>>({})
  readonly ariaLabel = input('Board', { alias: 'aria-label' })
  readonly class = input('')
  /** One finished move, by pointer or keyboard. A cancelled move is not reported. */
  readonly moved = output<IvKanbanMove<T>>()

  protected readonly template = contentChild.required<TemplateRef<unknown>>(TemplateRef)
  private readonly columnEls = viewChildren<ElementRef<HTMLElement>>('columnEl')
  private readonly announcer = inject(LiveAnnouncer)
  private readonly dir = inject(Directionality)
  private readonly injector = inject(Injector)
  protected readonly id = inject(IvIdGenerator).next('iv-kanban')

  private readonly grabbed = signal<{ key: unknown; column: string; index: number } | null>(null)
  /** True while a keyboard move re-renders: moving the focused node blurs it, which must not drop. */
  private moving = false

  protected readonly text = computed(() => ({ ...MESSAGES, ...this.messages() }))
  protected readonly classes = computed(() => cn('cn-kanban relative flex items-start overflow-x-auto', this.class()))

  protected isGrabbed(item: T): boolean {
    const grabbed = this.grabbed()
    return !!grabbed && grabbed.key === this.itemKey()(item)
  }

  protected toggle(event: MouseEvent, item: T, place: Place): void {
    // Space, Enter and screen readers click with detail 0. A pointer drags instead.
    if (event.detail !== 0) return
    const same = this.isGrabbed(item)
    this.release()
    if (same) return
    this.grabbed.set({ key: this.itemKey()(item), column: this.columns()[place.column].id, index: place.index })
    this.say('picked', place)
  }

  protected keydown(event: KeyboardEvent, place: Place): void {
    if (!this.grabbed()) return
    if (event.key !== 'Escape' && !event.key.startsWith('Arrow')) return
    event.preventDefault()
    event.stopPropagation()
    if (event.key === 'Escape') return this.cancel(place)

    const columns = this.columns()
    const x = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    const y = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    const across = this.dir.value === 'rtl' ? -x : x
    const column = Math.max(0, Math.min(columns.length - 1, place.column + across))
    // A card that changes column lands at the same height, or at the end of a shorter column.
    const last = columns[column].items.length - (column === place.column ? 1 : 0)
    const to = { column, index: Math.max(0, Math.min(last, place.index + y)) }
    if (to.column === place.column && to.index === place.index) return
    this.relocate(place, to)
    this.say('moved', to)
  }

  protected blur(): void {
    if (!this.moving) this.release()
  }

  /** Drops the picked up card where it is. */
  protected release(): void {
    const grabbed = this.grabbed()
    if (!grabbed) return
    this.grabbed.set(null)
    const place = this.find(grabbed.key)
    if (!place) return
    this.say('dropped', place)
    const column = this.columns()[place.column]
    this.report(column.items[place.index], grabbed.column, grabbed.index, column.id, place.index)
  }

  protected drop(event: CdkDragDrop<string>): void {
    const columns = this.columns()
    const from = columns.findIndex((column) => column.id === event.previousContainer.data)
    const to = columns.findIndex((column) => column.id === event.container.data)
    if (from < 0 || to < 0) return
    const item = columns[from].items[event.previousIndex]
    this.relocate({ column: from, index: event.previousIndex }, { column: to, index: event.currentIndex })
    this.report(item, columns[from].id, event.previousIndex, columns[to].id, event.currentIndex)
  }

  private report(item: T, fromColumn: string, fromIndex: number, toColumn: string, toIndex: number): void {
    if (fromColumn === toColumn && fromIndex === toIndex) return
    this.moved.emit({ item, fromColumn, toColumn, fromIndex, toIndex })
  }

  private cancel(place: Place): void {
    const grabbed = this.grabbed()!
    this.grabbed.set(null)
    // Moves the one card back, so cards added or removed meanwhile survive.
    const column = this.columns().findIndex((c) => c.id === grabbed.column)
    if (column < 0) return
    const last = this.columns()[column].items.length - (column === place.column ? 1 : 0)
    const to = { column, index: Math.min(grabbed.index, last) }
    this.relocate(place, to)
    this.say('cancelled', to)
  }

  private find(key: unknown): Place | null {
    for (const [column, { items }] of this.columns().entries()) {
      const index = items.findIndex((item) => this.itemKey()(item) === key)
      if (index >= 0) return { column, index }
    }
    return null
  }

  private handle(place: Place): HTMLElement | undefined {
    return this.columnEls()[place.column]?.nativeElement.querySelectorAll<HTMLElement>('[data-slot="kanban-handle"]')[
      place.index
    ]
  }

  private relocate(from: Place, to: Place): void {
    if (from.column === to.column && from.index === to.index) return
    const columns = this.columns().map((column) => ({ ...column, items: [...column.items] }))
    transferArrayItem(columns[from.column].items, columns[to.column].items, from.index, to.index)
    const focused = this.handle(from)
    const keepFocus = !!focused && focused === focused.ownerDocument.activeElement
    this.moving = keepFocus
    this.columns.set(columns)
    if (!keepFocus) return
    afterNextRender(
      () => {
        this.handle(to)?.focus()
        this.moving = false
      },
      { injector: this.injector },
    )
  }

  private say(kind: 'picked' | 'moved' | 'dropped' | 'cancelled', place: Place): void {
    const column = this.columns()[place.column]
    const label = this.itemLabel()(column.items[place.index])
    void this.announcer.announce(
      this.text()[kind](label, column.title, place.index + 1, column.items.length),
      'assertive',
    )
  }
}

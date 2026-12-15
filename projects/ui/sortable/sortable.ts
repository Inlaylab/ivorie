import { LiveAnnouncer } from '@angular/cdk/a11y'
import { Directionality } from '@angular/cdk/bidi'
import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop'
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

export type IvSortableOrientation = 'vertical' | 'horizontal' | 'grid'

/** A finished move: the item and its old and new position. */
export interface IvSortableMove<T> {
  item: T
  from: number
  to: number
}

/** Every text the list says. Positions start at 1. */
export interface IvSortableMessages {
  handle: (label: string) => string
  instructions: string
  picked: (label: string, position: number, total: number) => string
  moved: (label: string, position: number, total: number) => string
  dropped: (label: string, position: number, total: number) => string
  cancelled: (label: string, position: number, total: number) => string
}

const MESSAGES: IvSortableMessages = {
  handle: (label) => `Move ${label}`,
  instructions: 'Press Space or Enter to pick up. Use the arrow keys to move, Space or Enter to drop, Escape to cancel.',
  picked: (label, position, total) => `Picked up ${label}. Position ${position} of ${total}.`,
  moved: (label, position, total) => `${label} moved to position ${position} of ${total}.`,
  dropped: (label, position, total) => `Dropped ${label} at position ${position} of ${total}.`,
  cancelled: (label, position, total) => `Move cancelled. ${label} is back at position ${position} of ${total}.`,
}

/** A list or grid the person reorders by dragging a handle, or by keyboard from the same handle. */
@Component({
  selector: 'iv-sortable',
  imports: [CdkDropList, CdkDrag, CdkDragHandle, NgTemplateOutlet, IvIcon],
  host: { 'data-slot': 'sortable', class: 'contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span hidden [id]="hintId">{{ text().instructions }}</span>
    <div
      cdkDropList
      role="list"
      [cdkDropListOrientation]="listOrientation()"
      [attr.aria-label]="ariaLabel()"
      [attr.data-orientation]="orientation()"
      [class]="classes()"
      (cdkDropListDropped)="drop($event)"
    >
      @for (item of items(); track itemKey()(item); let i = $index) {
        <div
          cdkDrag
          cdkDragPreviewContainer="parent"
          role="listitem"
          data-slot="sortable-item"
          class="cn-sortable-item flex min-w-0 items-center gap-2 motion-safe:[&.cdk-drag-animating]:transition-transform motion-safe:[.cdk-drop-list-dragging>&:not(.cdk-drag-preview)]:transition-transform"
          [class.shrink-0]="orientation() === 'horizontal'"
          [attr.data-grabbed]="isGrabbed(item) ? '' : null"
          (cdkDragStarted)="release()"
        >
          <button
            #handle
            type="button"
            cdkDragHandle
            data-slot="sortable-handle"
            class="cn-sortable-handle grid size-8 shrink-0 cursor-grab touch-none place-items-center outline-none pointer-coarse:size-11 [&_svg]:size-4"
            [attr.aria-label]="text().handle(itemLabel()(item))"
            [attr.aria-describedby]="hintId"
            [attr.aria-pressed]="isGrabbed(item)"
            (click)="toggle($event, item, i)"
            (keydown)="keydown($event, i)"
            (blur)="blur()"
          >
            <svg ivIcon="grip-vertical" aria-hidden="true"></svg>
          </button>
          <div class="min-w-0 flex-1">
            <ng-container *ngTemplateOutlet="template(); context: { $implicit: item, index: i }" />
          </div>
        </div>
      }
    </div>
  `,
})
export class IvSortable<T> {
  readonly items = model.required<T[]>()
  /** A stable, unique value per item. */
  readonly itemKey = input.required<(item: T) => unknown>()
  /** The name of an item, for its handle and the announcements. */
  readonly itemLabel = input.required<(item: T) => string>()
  readonly orientation = input<IvSortableOrientation>('vertical')
  readonly messages = input<Partial<IvSortableMessages>>({})
  readonly ariaLabel = input('Sortable list', { alias: 'aria-label' })
  readonly class = input('')
  /** One finished move, by pointer or keyboard. A cancelled move is not reported. */
  readonly sorted = output<IvSortableMove<T>>()

  protected readonly template = contentChild.required<TemplateRef<unknown>>(TemplateRef)
  private readonly handles = viewChildren<ElementRef<HTMLButtonElement>>('handle')
  private readonly announcer = inject(LiveAnnouncer)
  private readonly dir = inject(Directionality)
  private readonly injector = inject(Injector)
  protected readonly hintId = inject(IvIdGenerator).next('iv-sortable-hint')

  private readonly grabbed = signal<{ key: unknown; from: number } | null>(null)
  /** True while a keyboard move re-renders: moving the focused node blurs it, which must not drop. */
  private moving = false

  protected readonly text = computed(() => ({ ...MESSAGES, ...this.messages() }))
  protected readonly listOrientation = computed(() => {
    const orientation = this.orientation()
    return orientation === 'grid' ? 'mixed' : orientation
  })
  protected readonly classes = computed(() =>
    cn(
      'cn-sortable',
      {
        vertical: 'flex flex-col',
        horizontal: 'flex overflow-x-auto',
        grid: 'grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))]',
      }[this.orientation()],
      this.class(),
    ),
  )

  protected isGrabbed(item: T): boolean {
    const grabbed = this.grabbed()
    return !!grabbed && grabbed.key === this.itemKey()(item)
  }

  protected toggle(event: MouseEvent, item: T, index: number): void {
    // Space, Enter and screen readers click with detail 0. A pointer drags instead.
    if (event.detail !== 0) return
    const same = this.isGrabbed(item)
    this.release()
    if (same) return
    this.grabbed.set({ key: this.itemKey()(item), from: index })
    this.say('picked', index)
  }

  protected keydown(event: KeyboardEvent, index: number): void {
    if (!this.grabbed()) return
    if (event.key !== 'Escape' && !event.key.startsWith('Arrow')) return
    event.preventDefault()
    event.stopPropagation()
    if (event.key === 'Escape') return this.cancel(index)

    const x = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    const y = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    const across = this.dir.value === 'rtl' ? -x : x
    const orientation = this.orientation()
    const step = orientation === 'vertical' ? y : orientation === 'horizontal' ? across : across || y * this.perRow()
    const to = Math.max(0, Math.min(this.items().length - 1, index + step))
    if (to === index) return
    this.reorder(index, to)
    this.say('moved', to)
  }

  protected blur(): void {
    if (!this.moving) this.release()
  }

  /** Drops the picked up item where it is. */
  protected release(): void {
    const grabbed = this.grabbed()
    if (!grabbed) return
    this.grabbed.set(null)
    const to = this.items().findIndex((item) => this.itemKey()(item) === grabbed.key)
    if (to < 0) return
    this.say('dropped', to)
    if (to !== grabbed.from) this.sorted.emit({ item: this.items()[to], from: grabbed.from, to })
  }

  protected drop(event: CdkDragDrop<unknown>): void {
    const { previousIndex: from, currentIndex: to } = event
    if (from === to) return
    const item = this.items()[from]
    this.reorder(from, to)
    this.sorted.emit({ item, from, to })
  }

  private cancel(index: number): void {
    // Moves the one item back, so items added or removed meanwhile survive.
    const to = Math.min(this.grabbed()!.from, this.items().length - 1)
    this.grabbed.set(null)
    this.reorder(index, to)
    this.say('cancelled', to)
  }

  private reorder(from: number, to: number): void {
    if (from === to) return
    const items = [...this.items()]
    moveItemInArray(items, from, to)
    const focused = this.handles()[from]?.nativeElement
    const keepFocus = !!focused && focused === focused.ownerDocument.activeElement
    this.moving = keepFocus
    this.items.set(items)
    if (!keepFocus) return
    afterNextRender(
      () => {
        this.handles()[to]?.nativeElement.focus()
        this.moving = false
      },
      { injector: this.injector },
    )
  }

  private perRow(): number {
    const cells = this.handles().map((handle) => handle.nativeElement.parentElement!)
    return cells.filter((cell) => cell.offsetTop === cells[0].offsetTop).length
  }

  private say(kind: 'picked' | 'moved' | 'dropped' | 'cancelled', index: number): void {
    const items = this.items()
    void this.announcer.announce(this.text()[kind](this.itemLabel()(items[index]), index + 1, items.length), 'assertive')
  }
}

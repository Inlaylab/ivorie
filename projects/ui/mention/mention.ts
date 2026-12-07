import { Overlay, OverlayRef } from '@angular/cdk/overlay'
import { ComponentPortal } from '@angular/cdk/portal'
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core'
import { IvIdGenerator, cn, connectedPositions } from '@inlaylab/ivorie/core'

export interface IvMentionItem {
  /** What the app stores. */
  value: string
  /** What the list shows and the field gets after the trigger: `@label `. */
  label: string
  /** A short note beside the label. */
  description?: string
}

/** A fixed list, filtered by label as the reader types, or a function that returns the items for a query. */
export type IvMentionSource =
  | readonly IvMentionItem[]
  | ((query: string) => readonly IvMentionItem[] | Promise<readonly IvMentionItem[]>)

/** Item sources by trigger character: `{ '@': people, '/': commands }`. */
export type IvMentionSources = Readonly<Record<string, IvMentionSource>>

export interface IvMentionEvent {
  trigger: string
  item: IvMentionItem
}

interface Match {
  trigger: string
  query: string
  /** Where the trigger sits in the value. */
  start: number
}

/** The word right before the caret, when it starts with a trigger. */
function findMatch(value: string, caret: number, sources: IvMentionSources): Match | null {
  const word = /(?:^|\s)(\S+)$/.exec(value.slice(0, caret))?.[1]
  if (!word || !Object.hasOwn(sources, word[0])) return null
  return { trigger: word[0], query: word.slice(1), start: caret - word.length }
}

/**
 * Suggests people, commands or tags in a text field. Typing a trigger (`@`, `/`) at the start of a
 * word opens a listbox below the field; picking an item writes `@label ` in place of what was typed.
 * The field stays focused and keeps the combobox pattern: `aria-activedescendant` names the
 * highlighted option. On an input the field is a `combobox` with `aria-expanded`; a textarea takes no role,
 * and ARIA allows `aria-expanded` on neither a textarea nor a textbox, so it gets `aria-controls` and
 * `aria-activedescendant` only. The text changes through an `input` event, so forms and `ngModel` see it.
 */
@Directive({
  selector: 'textarea[ivMention], input[ivMention]',
  host: {
    'aria-autocomplete': 'list',
    '[attr.role]': 'isInput ? "combobox" : null',
    '[attr.aria-expanded]': 'isInput ? open() : null',
    '[attr.aria-controls]': 'open() ? listId : null',
    '[attr.aria-activedescendant]': 'open() ? optionId(active()) : null',
    '(input)': 'update()',
    '(click)': 'update()',
    '(blur)': 'close()',
  },
})
export class IvMention {
  readonly sources = input.required<IvMentionSources>({ alias: 'ivMention' })
  /** Names the list for screen readers. */
  readonly label = input('Suggestions', { alias: 'ivMentionLabel' })
  /** The reader picked an item; the field already holds it. */
  readonly mentioned = output<IvMentionEvent>()

  readonly listId = inject(IvIdGenerator).next('iv-mention')
  readonly items = signal<readonly IvMentionItem[]>([])
  readonly active = signal(0)
  private readonly match = signal<Match | null>(null)
  readonly open = computed(() => this.match() !== null && this.items().length > 0)

  private readonly field = inject<ElementRef<HTMLTextAreaElement | HTMLInputElement>>(ElementRef).nativeElement
  protected readonly isInput = this.field.tagName === 'INPUT'
  private readonly overlay = inject(Overlay)
  private readonly injector = inject(Injector)
  private overlayRef?: OverlayRef
  /** Drops answers to queries the reader has already typed past. */
  private request = 0

  constructor() {
    // Capture runs before other keydown listeners on the field, so Enter picks an item instead of
    // reaching a handler that would send the form (prompt-input).
    const onKeydown = (event: Event) => this.onKeydown(event as KeyboardEvent)
    this.field.addEventListener('keydown', onKeydown, { capture: true })
    inject(DestroyRef).onDestroy(() => {
      this.field.removeEventListener('keydown', onKeydown, { capture: true })
      this.overlayRef?.dispose()
    })
    // The overlay exists only after the reader typed a trigger: never on the server.
    effect(() => {
      const open = this.open()
      untracked(() => (open ? this.attach() : this.overlayRef?.detach()))
    })
  }

  optionId(index: number): string {
    return `${this.listId}-${index}`
  }

  /** Reads the word at the caret and opens, filters or closes the list. */
  update(): void {
    const match = findMatch(this.field.value, this.field.selectionStart ?? this.field.value.length, this.sources())
    this.match.set(match)
    const id = ++this.request
    if (!match) return this.items.set([])
    const source = this.sources()[match.trigger]
    const query = match.query.toLowerCase()
    const result =
      typeof source === 'function' ? source(match.query) : source.filter((i) => i.label.toLowerCase().includes(query))
    Promise.resolve(result).then((items) => {
      if (id !== this.request) return
      this.items.set(items)
      this.active.set(0)
    })
  }

  close(): void {
    this.request++
    this.match.set(null)
    this.items.set([])
  }

  /** Writes `<trigger><label> ` in place of the typed trigger and query. */
  select(item: IvMentionItem): void {
    const match = this.match()
    if (!match) return
    const { value } = this.field
    const end = match.start + 1 + match.query.length
    const text = `${match.trigger}${item.label} `
    this.field.value = value.slice(0, match.start) + text + value.slice(end)
    const caret = match.start + text.length
    this.field.setSelectionRange(caret, caret)
    this.close()
    this.field.dispatchEvent(new Event('input', { bubbles: true }))
    this.mentioned.emit({ trigger: match.trigger, item })
  }

  private onKeydown(event: KeyboardEvent): void {
    if (!this.open() || event.isComposing) return
    const count = this.items().length
    if (event.key === 'ArrowDown') this.active.update((i) => (i + 1) % count)
    else if (event.key === 'ArrowUp') this.active.update((i) => (i - 1 + count) % count)
    else if (event.key === 'Enter' || event.key === 'Tab') this.select(this.items()[this.active()])
    else if (event.key === 'Escape') this.close()
    else return
    event.preventDefault()
    // Escape must not close a dialog around the field; Enter must not send its form.
    event.stopImmediatePropagation()
  }

  private attach(): void {
    if (!this.overlayRef) {
      const [below, above] = connectedPositions('bottom', 'start', 4)
      this.overlayRef = this.overlay.create({
        positionStrategy: this.overlay
          .position()
          .flexibleConnectedTo(this.field)
          .withPositions([below, above])
          .withPush(false)
          .withViewportMargin(8),
        scrollStrategy: this.overlay.scrollStrategies.reposition(),
      })
    }
    if (!this.overlayRef.hasAttached()) {
      this.overlayRef.attach(new ComponentPortal(IvMentionContent, null, this.injector))
    }
  }
}

/** The list of suggestions. Created by IvMention in an overlay; focus stays in the field. */
@Component({
  selector: 'iv-mention-content',
  host: { 'data-slot': 'mention-content', 'data-open': '', '[class]': 'classes' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="listbox" class="cn-combobox-list block overflow-y-auto overscroll-contain" [id]="mention.listId" [attr.aria-label]="mention.label()">
      @for (item of mention.items(); track item.value; let i = $index) {
        <div
          data-slot="mention-item"
          role="option"
          [id]="mention.optionId(i)"
          [attr.aria-selected]="i === mention.active()"
          [attr.data-highlighted]="i === mention.active() ? '' : null"
          class="cn-combobox-item relative flex w-full cursor-default items-center outline-hidden select-none pr-2"
          (mousedown)="$event.preventDefault()"
          (mouseenter)="mention.active.set(i)"
          (click)="mention.select(item)"
        >
          <span class="truncate">{{ item.label }}</span>&ngsp;@if (item.description) {<span class="cn-mention-item-description ml-auto truncate">{{ item.description }}</span>}
        </div>
      }
    </div>
  `,
})
class IvMentionContent {
  protected readonly mention = inject(IvMention)
  protected readonly classes = cn('cn-combobox-content block w-72 max-w-[calc(100vw-1rem)] [--available-height:18rem]')
}

export const IV_MENTION_IMPORTS = [IvMention] as const

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  untracked,
} from '@angular/core'
import { NgTemplateOutlet } from '@angular/common'
import { LiveAnnouncer } from '@angular/cdk/a11y'
import { Tree, TreeItem, TreeItemGroup } from '@angular/aria/tree'
import { cn } from '@inlaylab/ivorie/core'
import { IconData, IconName, IconNode, IvIcon } from '@inlaylab/ivorie/icon'

export interface IvTreeNode<V = string> {
  /** Unique in the whole tree. */
  value: V
  label: string
  children?: IvTreeNode<V>[]
  /** The node has children that are not loaded yet. Leave `children` unset until they are. */
  hasChildren?: boolean
  disabled?: boolean
  icon?: IconName | IconData | IconNode
}

/** A tree from plain data: arrow keys, type-ahead, single or multi select. */
@Component({
  selector: 'iv-tree',
  imports: [Tree, TreeItem, TreeItemGroup, NgTemplateOutlet, IvIcon],
  host: {
    'data-slot': 'tree',
    '[class]': 'classes()',
    // The name belongs to the element with role="tree".
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '(focusout)': 'onFocusOut($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul
      ngTree
      #tree="ngTree"
      class="flex flex-col"
      [multi]="multi()"
      [disabled]="disabled()"
      [(value)]="value"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
    >
      <ng-container *ngTemplateOutlet="branch; context: { nodes: nodes(), parent: tree }" />
    </ul>

    <ng-template #branch let-nodes="nodes" let-parent="parent">
      @for (node of $any(nodes); track node.value) {
        <li
          ngTreeItem
          #item="ngTreeItem"
          class="cn-tree-item outline-none"
          [parent]="parent"
          [value]="node.value"
          [label]="node.label"
          [disabled]="!!node.disabled"
          [expanded]="isExpanded(node.value)"
          (expandedChange)="setExpanded(node.value, $event)"
          [attr.aria-busy]="isLoading(node) || null"
        >
          <div data-slot="tree-row" class="cn-tree-row flex min-w-0 cursor-default items-center select-none">
            @if (isBranch(node)) {
              <!-- Pointer only: the arrow keys do this from the keyboard. -->
              <span
                data-slot="tree-toggle"
                aria-hidden="true"
                class="cn-tree-toggle grid shrink-0 place-items-center"
                (click)="onToggle($event, node)"
              >
                <svg
                  ivIcon="chevron-right"
                  class="size-4 motion-safe:transition-transform"
                  [class]="isExpanded(node.value) ? 'rotate-90' : 'rtl:rotate-180'"
                ></svg>
              </span>
            } @else {
              <span aria-hidden="true" class="cn-tree-toggle shrink-0"></span>
            }
            @if (isLoading(node)) {
              <svg ivIcon="loader-circle" class="size-4 shrink-0 motion-safe:animate-spin"></svg>
            } @else if (node.icon) {
              <svg [ivIcon]="node.icon" class="size-4 shrink-0"></svg>
            }
            <span class="truncate">{{ node.label }}</span>
          </div>
          @if (isBranch(node)) {
            <ul role="group" class="cn-tree-group flex flex-col">
              <ng-template ngTreeItemGroup [ownedBy]="item" #group="ngTreeItemGroup">
                <ng-container *ngTemplateOutlet="branch; context: { nodes: node.children ?? [], parent: group }" />
              </ng-template>
            </ul>
          }
        </li>
      }
    </ng-template>
  `,
})
export class IvTree<V = string> {
  readonly nodes = input.required<readonly IvTreeNode<V>[]>()
  /** The selected values. One at most without `multi`. */
  readonly value = model<V[]>([])
  /** The values of the open branches. */
  readonly expanded = model<V[]>([])
  readonly multi = input(false, { transform: booleanAttribute })
  readonly disabled = input(false, { transform: booleanAttribute })
  /** Read to screen readers when a branch starts to load. */
  readonly loadingLabel = input<(label: string) => string>((label) => `Loading ${label}`)
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' })
  readonly class = input('')

  /** A `hasChildren` node was opened and has no `children` yet. Set them on that node in `nodes`. */
  readonly loadChildren = output<IvTreeNode<V>>()
  /** Focus left the tree. Signal forms mark the field as touched. */
  readonly touch = output<void>()

  private readonly host: ElementRef<HTMLElement> = inject(ElementRef)
  private readonly announcer = inject(LiveAnnouncer)
  private readonly open = computed(() => new Set(this.expanded()))
  private readonly loading = computed(() => {
    const found: IvTreeNode<V>[] = []
    const walk = (nodes: readonly IvTreeNode<V>[]) => {
      for (const node of nodes) {
        if (this.isLoading(node)) found.push(node)
        else walk(node.children ?? [])
      }
    }
    walk(this.nodes())
    return found
  })

  protected readonly classes = computed(() => cn('cn-tree block', this.class()))

  constructor() {
    // Ask when a branch starts to load. Closing and opening it again asks again, so a failed load can retry.
    let asked = new Set<V>()
    afterRenderEffect(() => {
      const loading = this.loading()
      untracked(() => {
        for (const node of loading) {
          if (asked.has(node.value)) continue
          void this.announcer.announce(this.loadingLabel()(node.label), 'polite')
          this.loadChildren.emit(node)
        }
        asked = new Set(loading.map((node) => node.value))
      })
    })
  }

  protected isExpanded(value: V) {
    return this.open().has(value)
  }

  protected isBranch(node: IvTreeNode<V>) {
    return node.children ? node.children.length > 0 : !!node.hasChildren
  }

  protected isLoading(node: IvTreeNode<V>) {
    return !!node.hasChildren && !node.children && this.isExpanded(node.value)
  }

  protected setExpanded(value: V, open: boolean) {
    if (open === this.isExpanded(value)) return
    this.expanded.update((all) => (open ? [...all, value] : all.filter((v) => v !== value)))
  }

  /** The chevron opens and closes only. A click on the rest of the row also selects. */
  protected onToggle(event: Event, node: IvTreeNode<V>) {
    event.stopPropagation()
    if (!this.disabled() && !node.disabled) this.setExpanded(node.value, !this.isExpanded(node.value))
  }

  protected onFocusOut(event: FocusEvent) {
    if (!this.host.nativeElement.contains(event.relatedTarget as Node | null)) this.touch.emit()
  }
}

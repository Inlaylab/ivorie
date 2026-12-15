import { LiveAnnouncer } from '@angular/cdk/a11y'
import { NgTemplateOutlet } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  afterRenderEffect,
  computed,
  contentChild,
  inject,
  input,
  model,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvIdGenerator, cn, ivEdgePath } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'

export type IvFlowStatus = 'idle' | 'running' | 'done' | 'error'

export interface IvFlowNode {
  id: string
  label: string
  /** Top left corner, in graph pixels. A node without it is placed by the edges. */
  x?: number
  y?: number
  status?: IvFlowStatus
  description?: string
}

export interface IvFlowEdge {
  from: string
  to: string
  label?: string
}

/** Every text the graph shows or says. */
export interface IvFlowMessages {
  instructions: string
  zoomIn: string
  zoomOut: string
  fit: string
  status: Record<IvFlowStatus, string>
  node: (label: string, status: string, description: string, targets: string[]) => string
  moved: (label: string, x: number, y: number) => string
}

const MESSAGES: IvFlowMessages = {
  instructions:
    'Arrow keys pan the graph. Plus and minus zoom. Tab to a node, then move it with the arrow keys. Hold Shift for bigger steps.',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  fit: 'Fit',
  status: { idle: 'Idle', running: 'Running', done: 'Done', error: 'Error' },
  node: (label, status, description, targets) =>
    [label, status, description, targets.length ? `Connects to ${targets.join(', ')}` : 'No outgoing connections']
      .filter(Boolean)
      .map((part) => part.replace(/\.$/, ''))
      .join('. ') + '.',
  moved: (label, x, y) => `${label} moved to ${x}, ${y}.`,
}

const ICONS = { idle: 'minus', running: 'loader-circle', done: 'circle-check', error: 'circle-alert' } as const
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

// shortcut: the automatic layout and the server assume cards of this size, lay out by measured size if templates get bigger.
const WIDTH = 192
const HEIGHT = 96
const PAD = 24
/** Room under a fitted graph for the zoom buttons. */
const CONTROLS = 40

interface View {
  x: number
  y: number
  scale: number
}

/** Columns by the longest path into a node. A cycle is cut at the edge back to the node listed first. */
function layout<T extends IvFlowNode>(nodes: T[], edges: IvFlowEdge[]) {
  const out = new Map(nodes.map((n) => [n.id, [] as string[]]))
  for (const edge of edges) if (out.has(edge.to)) out.get(edge.from)?.push(edge.to)
  const order: string[] = []
  const seen = new Set<string>()
  const visit = (id: string) => {
    if (seen.has(id)) return
    seen.add(id)
    out.get(id)!.forEach(visit)
    order.push(id)
  }
  nodes.forEach((n) => visit(n.id))
  order.reverse()
  const rank = new Map(order.map((id, i) => [id, i]))
  const depth = new Map<string, number>()
  for (const id of order)
    for (const to of out.get(id)!)
      if (rank.get(to)! > rank.get(id)!) depth.set(to, Math.max(depth.get(to) ?? 0, (depth.get(id) ?? 0) + 1))
  const columns: T[][] = []
  for (const node of nodes) (columns[depth.get(node.id) ?? 0] ??= []).push(node)
  const tallest = Math.max(0, ...columns.map((c) => c.length))
  return columns.flatMap((column, i) =>
    column.map((node, row) => ({
      node,
      x: node.x ?? i * (WIDTH + 64),
      y: node.y ?? (row + (tallest - column.length) / 2) * (HEIGHT + 32),
    })),
  )
}

/** A node graph for agent and workflow views. Pan, zoom, and move nodes by pointer or keyboard. */
@Component({
  selector: 'iv-flow',
  imports: [NgTemplateOutlet, IvButton, IvIcon],
  host: { 'data-slot': 'flow', '[attr.aria-label]': 'null', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span hidden [id]="hintId">{{ text().instructions }}</span>
    <div
      #canvas
      data-slot="flow-canvas"
      role="application"
      tabindex="0"
      class="cn-flow-canvas absolute inset-0 rounded-[inherit] cursor-grab touch-none overflow-clip outline-none select-none"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-describedby]="hintId"
      (keydown)="key($event)"
      (pointerdown)="down($event)"
      (pointermove)="move($event)"
      (pointerup)="up()"
      (pointercancel)="up()"
      (pointerleave)="up()"
      (wheel)="wheel($event)"
    >
      <div data-slot="flow-world" class="absolute top-0 left-0 origin-top-left" [style.transform]="transform()">
        <svg class="pointer-events-none absolute top-0 left-0 size-px overflow-visible" fill="none" aria-hidden="true">
          <marker [id]="arrowId" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
            <path class="cn-flow-arrow" d="M0 0 8 4 0 8Z" />
          </marker>
          @for (line of lines(); track $index) {
            <path class="cn-flow-edge" [attr.d]="line.d" [attr.marker-end]="'url(#' + arrowId + ')'" />
            @if (line.running) {
              <path class="cn-flow-dash motion-safe:animate-[iv-dash_0.8s_linear_infinite]" stroke-dasharray="6 6" [attr.d]="line.d" />
            }
            @if (line.label) {
              <text class="cn-flow-edge-label" text-anchor="middle" dominant-baseline="middle" [attr.x]="line.x" [attr.y]="line.y">{{ line.label }}</text>
            }
          }
        </svg>
        @for (item of items(); track item.node.id) {
          <div
            #card
            data-slot="flow-node"
            role="group"
            tabindex="0"
            class="cn-flow-item absolute w-max cursor-move outline-none"
            [attr.data-id]="item.node.id"
            [attr.data-status]="item.node.status ?? null"
            [attr.aria-label]="item.text"
            [style.left.px]="item.x"
            [style.top.px]="item.y"
            (keydown)="key($event, item)"
            (focusin)="reveal(item)"
          >
            @if (template(); as custom) {
              <ng-container *ngTemplateOutlet="custom; context: { $implicit: item.node }" />
            } @else {
              <div class="cn-flow-node flex w-48 flex-col">
                <div class="cn-flow-node-title truncate">{{ item.node.label }}</div>
                @if (item.node.description) {
                  <div class="cn-flow-node-description line-clamp-2">{{ item.node.description }}</div>
                }
                @if (item.node.status; as status) {
                  <div class="cn-flow-node-status flex items-center">
                    <svg [ivIcon]="icons[status]" class="size-3.5" [class]="status === 'running' ? 'motion-safe:animate-spin' : ''" aria-hidden="true"></svg>
                    {{ text().status[status] }}
                  </div>
                }
              </div>
            }
          </div>
        }
      </div>
    </div>
    <div class="cn-flow-controls absolute right-2 bottom-2 flex">
      <button ivButton type="button" variant="ghost" size="icon-sm" class="pointer-coarse:size-11" [attr.aria-label]="text().zoomOut" (click)="zoom(1 / 1.2)">
        <svg ivIcon="minus" aria-hidden="true"></svg>
      </button>
      <button ivButton type="button" variant="ghost" size="icon-sm" class="pointer-coarse:size-11" [attr.aria-label]="text().zoomIn" (click)="zoom(1.2)">
        <svg ivIcon="plus" aria-hidden="true"></svg>
      </button>
      <button ivButton type="button" variant="ghost" size="sm" data-slot="flow-fit" class="pointer-coarse:h-11" (click)="manual.set(null)">
        {{ text().fit }}
      </button>
    </div>
  `,
})
export class IvFlow<T extends IvFlowNode = IvFlowNode> {
  /** Moving a node writes its `x` and `y` here. */
  readonly nodes = model.required<T[]>()
  readonly edges = input<IvFlowEdge[]>([])
  readonly messages = input<Partial<IvFlowMessages>>({})
  readonly ariaLabel = input('Flow', { alias: 'aria-label' })
  readonly class = input('')

  protected readonly template = contentChild(TemplateRef)
  private readonly canvas = viewChild.required<ElementRef<HTMLElement>>('canvas')
  private readonly cards = viewChildren<ElementRef<HTMLElement>>('card')
  private readonly announcer = inject(LiveAnnouncer)

  private readonly ids = inject(IvIdGenerator)
  protected readonly hintId = this.ids.next('iv-flow-hint')
  protected readonly arrowId = this.ids.next('iv-flow-arrow')
  protected readonly icons = ICONS

  /** The canvas and node sizes. Unknown on the server. */
  private readonly size = signal<{ width: number; height: number } | null>(null)
  private readonly measured = signal(new Map<string, { width: number; height: number }>())
  /** The view the person chose. Until then, and after Fit, the graph is fitted. */
  protected readonly manual = signal<View | null>(null)
  private drag?: { pointer: number; x: number; y: number; view: View; item?: { node: T; x: number; y: number }; moved: boolean }

  protected readonly text = computed(() => ({ ...MESSAGES, ...this.messages() }))
  protected readonly classes = computed(() => cn('cn-flow relative block h-96 w-full min-w-0', this.class()))
  private readonly placed = computed(() => layout(this.nodes(), this.edges()))

  protected readonly items = computed(() => {
    const text = this.text()
    const labels = new Map(this.nodes().map((n) => [n.id, n.label]))
    return this.placed().map(({ node, x, y }) => {
      const targets = this.edges()
        .filter((e) => e.from === node.id && labels.has(e.to))
        .map((e) => labels.get(e.to) + (e.label ? ` (${e.label})` : ''))
      return {
        node,
        x,
        y,
        width: WIDTH,
        height: HEIGHT,
        ...this.measured().get(node.id),
        text: text.node(node.label, node.status ? text.status[node.status] : '', node.description ?? '', targets),
      }
    })
  })

  protected readonly lines = computed(() => {
    const byId = new Map(this.items().map((i) => [i.node.id, i]))
    return this.edges().flatMap((edge) => {
      const from = byId.get(edge.from)
      const to = byId.get(edge.to)
      if (!from || !to || from === to) return []
      const d = ivEdgePath(from, to)
      // The curve is symmetric, so its middle is the middle of its two ends.
      const n = d.match(/-?[\d.]+/g)!.map(Number)
      return [{ d, label: edge.label, x: (n[0] + n[6]) / 2, y: (n[1] + n[7]) / 2, running: to.node.status === 'running' }]
    })
  })

  private readonly fitted = computed<View>(() => {
    const items = this.items()
    const left = items.length ? Math.min(...items.map((i) => i.x)) : 0
    const top = items.length ? Math.min(...items.map((i) => i.y)) : 0
    const size = this.size()
    if (!size) return { x: PAD - left, y: PAD - top, scale: 1 }
    const width = Math.max(WIDTH, ...items.map((i) => i.x + i.width - left))
    const height = Math.max(HEIGHT, ...items.map((i) => i.y + i.height - top))
    const room = size.height - CONTROLS
    const scale = Math.max(0.05, Math.min(1, (size.width - 2 * PAD) / width, (room - 2 * PAD) / height))
    return { x: (size.width - width * scale) / 2 - left * scale, y: (room - height * scale) / 2 - top * scale, scale }
  })
  private readonly view = computed(() => this.manual() ?? this.fitted())
  protected readonly transform = computed(() => {
    const { x, y, scale } = this.view()
    return `translate(${x}px, ${y}px) scale(${scale})`
  })

  constructor() {
    afterRenderEffect((onCleanup) => {
      const canvas = this.canvas().nativeElement
      const cards = this.cards().map((c) => c.nativeElement)
      const measure = () => {
        this.size.set(canvas.clientWidth ? { width: canvas.clientWidth, height: canvas.clientHeight } : null)
        // offset sizes ignore the zoom transform.
        this.measured.set(new Map(cards.map((c) => [c.dataset['id']!, { width: c.offsetWidth || WIDTH, height: c.offsetHeight || HEIGHT }])))
      }
      measure()
      const Observer = canvas.ownerDocument.defaultView?.ResizeObserver
      if (!Observer) return
      const sized = new Observer(measure)
      for (const el of [canvas, ...cards]) sized.observe(el)
      onCleanup(() => sized.disconnect())
    })
  }

  protected zoom(factor: number, at?: { x: number; y: number }): void {
    const view = this.view()
    const x = at?.x ?? (this.size()?.width ?? 0) / 2
    const y = at?.y ?? (this.size()?.height ?? 0) / 2
    const scale = Math.min(2, Math.max(Math.min(0.25, this.fitted().scale), view.scale * factor))
    const k = scale / view.scale
    this.manual.set({ scale, x: x - (x - view.x) * k, y: y - (y - view.y) * k })
  }

  /** Only with ctrl or meta (a trackpad pinch sends ctrl): a plain wheel scrolls the page. */
  protected wheel(event: WheelEvent): void {
    if (!event.ctrlKey && !event.metaKey) return
    event.preventDefault()
    const box = this.canvas().nativeElement.getBoundingClientRect()
    const delta = Math.max(-25, Math.min(25, event.deltaY))
    this.zoom(Math.exp(-delta / 100), { x: event.clientX - box.left, y: event.clientY - box.top })
  }

  protected key(event: KeyboardEvent, item?: { node: T; x: number; y: number; width: number; height: number }): void {
    // Keys typed in a control inside a node template stay there.
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return
    const arrow = ARROWS[event.key]
    if (event.key === '+' || event.key === '=') this.zoom(1.2)
    else if (event.key === '-') this.zoom(1 / 1.2)
    else if (!arrow) return
    else if (item) {
      const step = event.shiftKey ? 40 : 8
      const x = Math.round(item.x + arrow[0] * step)
      const y = Math.round(item.y + arrow[1] * step)
      this.manual.set(this.view())
      this.place(item.node.id, x, y)
      this.reveal({ ...item, x, y })
      this.announcer.announce(this.text().moved(item.node.label, x, y))
    } else {
      const view = this.view()
      this.manual.set({ ...view, x: view.x - arrow[0] * 40, y: view.y - arrow[1] * 40 })
    }
    event.preventDefault()
  }

  protected down(event: PointerEvent): void {
    const target = event.target as Element
    if (event.button !== 0 || target.closest('a, button, input, select, textarea, label, [contenteditable]')) return
    const id = target.closest<HTMLElement>('[data-slot=flow-node]')?.dataset['id']
    const item = this.items().find((i) => i.node.id === id)
    this.drag = { pointer: event.pointerId, x: event.clientX, y: event.clientY, view: this.view(), item, moved: false }
  }

  protected move(event: PointerEvent): void {
    const drag = this.drag
    if (!drag || event.pointerId !== drag.pointer) return
    if (!event.buttons) return this.up()
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 4) return
      drag.moved = true
      // Captured only once it is a drag, so a click inside a node stays a click.
      ;(event.currentTarget as Element).setPointerCapture?.(event.pointerId)
    }
    const { view, item } = drag
    this.manual.set(item ? view : { ...view, x: view.x + dx, y: view.y + dy })
    if (item) this.place(item.node.id, Math.round(item.x + dx / view.scale), Math.round(item.y + dy / view.scale))
  }

  protected up(): void {
    this.drag = undefined
  }

  /** Pans a focused node into view. Not while the pointer holds it. */
  protected reveal(item: { x: number; y: number; width: number; height: number }): void {
    const size = this.size()
    if (!size || this.drag) return
    const view = this.view()
    const shift = (from: number, length: number, room: number) =>
      from < 8 ? 8 - from : Math.min(0, Math.max(8 - from, room - 8 - from - length))
    const dx = shift(item.x * view.scale + view.x, item.width * view.scale, size.width)
    const dy = shift(item.y * view.scale + view.y, item.height * view.scale, size.height)
    if (dx || dy) this.manual.set({ ...view, x: view.x + dx, y: view.y + dy })
  }

  private place(id: string, x: number, y: number): void {
    this.nodes.update((nodes) => nodes.map((n) => (n.id === id ? { ...n, x, y } : n)))
  }
}

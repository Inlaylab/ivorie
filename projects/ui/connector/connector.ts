import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
} from '@angular/core'
import { cn, ivEdgePath } from '@inlaylab/ivorie/core'

/**
 * A line between two elements, for integration and workflow diagrams. Put it in a `relative` box with both of
 * them. `active` shows a moving dash, for a connection that is working. Give the diagram its own text for what
 * connects to what: the line is decoration.
 */
@Component({
  selector: 'iv-connector',
  host: { 'data-slot': 'connector', 'aria-hidden': 'true', '[attr.data-active]': 'active() ? "" : null', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg class="size-full overflow-visible" fill="none">
      <path class="cn-connector-line" [attr.d]="path()" />
      @if (active()) {
        <path class="cn-connector-dash motion-safe:animate-[iv-dash_0.8s_linear_infinite]" stroke-dasharray="6 6" [attr.d]="path()" />
      }
    </svg>
  `,
})
export class IvConnector {
  readonly from = input.required<Element>()
  readonly to = input.required<Element>()
  readonly active = input(false, { transform: booleanAttribute })
  readonly class = input('')

  protected readonly path = signal('')
  protected readonly classes = computed(() => cn('pointer-events-none absolute inset-0 block', this.class()))

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement
    afterRenderEffect((onCleanup) => {
      const from = this.from()
      const to = this.to()
      const draw = () => {
        const origin = host.getBoundingClientRect()
        const box = (el: Element) => {
          const r = el.getBoundingClientRect()
          return { x: r.left - origin.left, y: r.top - origin.top, width: r.width, height: r.height }
        }
        this.path.set(ivEdgePath(box(from), box(to)))
      }
      draw()
      const Observer = host.ownerDocument.defaultView?.ResizeObserver
      if (!Observer) return
      const sized = new Observer(draw)
      for (const el of [host, from, to]) sized.observe(el)
      onCleanup(() => sized.disconnect())
    })
  }
}

import { Overlay, OverlayRef } from '@angular/cdk/overlay'
import { TemplatePortal } from '@angular/cdk/portal'
import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  Injector,
  TemplateRef,
  ViewContainerRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  model,
  untracked,
  viewChild,
} from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvIdGenerator, Side, cn, connectedPositions } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'

export interface IvTourStep {
  /** A CSS selector or the element itself. When it is not found, the step shows centered. */
  target: string | Element
  title: string
  description: string
  /** Side of the target. Default `bottom`; flips when there is no room. */
  side?: Side
}

/** Coach marks: one step at a time next to its target, in a non-modal dialog. */
@Component({
  selector: 'iv-tour',
  imports: [IvButton, IvIcon],
  host: { 'data-slot': 'tour', 'style': 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #content>
      <!-- One root element, no block: a portal moves only the nodes that exist when it attaches. -->
      @let s = current();
      <div
        role="dialog"
        tabindex="-1"
        data-slot="tour-step"
        [attr.aria-labelledby]="id + '-title'"
        [attr.aria-describedby]="id + '-description'"
        [class]="classes()"
      >
        <button
          type="button"
          aria-label="Close tour"
          class="cn-tour-close absolute end-2 top-2 grid size-8 place-items-center outline-none pointer-coarse:size-11 [&_svg]:size-4"
          (click)="open.set(false)"
        >
          <svg ivIcon="x" aria-hidden="true"></svg>
        </button>
        <div [id]="id + '-title'" class="cn-tour-title pe-10">{{ s?.title }}</div>
        <p [id]="id + '-description'" class="cn-tour-description">{{ s?.description }}</p>
        <div class="flex items-center gap-2">
          <span class="cn-tour-count me-auto tabular-nums">{{ index() + 1 }} of {{ steps().length }}</span>
          @if (index() > 0) {
            <button ivButton variant="ghost" size="sm" class="pointer-coarse:min-h-11" (click)="step.set(index() - 1)">
              Back
            </button>
          }
          <button ivButton size="sm" class="pointer-coarse:min-h-11" (click)="next()">
            {{ index() < steps().length - 1 ? 'Next' : 'Done' }}
          </button>
        </div>
      </div>
    </ng-template>
  `,
})
export class IvTour {
  readonly steps = input.required<readonly IvTourStep[]>()
  readonly open = model(false)
  /** Index of the shown step, from 0. */
  readonly step = model(0)
  readonly class = input('')

  protected readonly id = inject(IvIdGenerator).next('iv-tour')
  private readonly overlay = inject(Overlay)
  private readonly container = inject(ViewContainerRef)
  private readonly injector = inject(Injector)
  private readonly document = inject(DOCUMENT)
  private readonly content = viewChild.required<TemplateRef<unknown>>('content')

  protected readonly index = computed(() => Math.max(0, Math.min(this.step(), this.steps().length - 1)))
  protected readonly current = computed(() => this.steps()[this.index()])
  protected readonly classes = computed(() =>
    cn('cn-tour-step relative z-50 flex w-80 max-w-[calc(100vw-1rem)] flex-col gap-2 outline-hidden', this.class()),
  )

  private overlayRef: OverlayRef | null = null
  private target: Element | null = null
  private returnFocus: HTMLElement | null = null
  // A target inside a scrolling box does not reach the overlay's own scroll listener.
  private readonly reposition = () => this.overlayRef?.updatePosition()

  constructor() {
    // Runs only in the browser, after the targets are in the DOM.
    afterRenderEffect(() => {
      const step = this.open() ? this.current() : undefined
      untracked(() => (step ? this.show(step) : this.hide()))
    })
    inject(DestroyRef).onDestroy(() => this.hide())
  }

  protected next(): void {
    if (this.index() < this.steps().length - 1) {
      this.step.set(this.index() + 1)
      return
    }
    this.open.set(false)
    this.step.set(0)
  }

  private show(step: IvTourStep): void {
    if (!this.overlayRef) {
      this.returnFocus = this.document.activeElement as HTMLElement | null
      this.document.addEventListener('scroll', this.reposition, true)
    }
    this.detach()

    const target = this.find(step.target)
    this.target = target
    target?.setAttribute('data-tour-target', '')
    target?.classList.add('cn-tour-target')
    // Instant: the overlay is placed against where the target ends up.
    target?.scrollIntoView?.({ block: 'center', inline: 'nearest', behavior: 'instant' })

    const position = this.overlay.position()
    this.overlayRef = this.overlay.create({
      positionStrategy: target
        ? position
            .flexibleConnectedTo(target as HTMLElement)
            .withPositions(connectedPositions(step.side ?? 'bottom', 'center', 12))
            .withViewportMargin(8)
            .withPush(true)
        : position.global().centerHorizontally().centerVertically(),
    })
    this.overlayRef.attach(new TemplatePortal(this.content(), this.container))
    this.overlayRef.keydownEvents().subscribe((event) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      this.open.set(false)
    })
    afterNextRender(
      () => {
        this.reposition()
        this.overlayRef?.overlayElement.querySelector<HTMLElement>('[role="dialog"]')?.focus({ preventScroll: true })
      },
      { injector: this.injector },
    )
  }

  private hide(): void {
    if (!this.overlayRef) return
    const active = this.document.activeElement
    // Give focus back, unless the person already moved elsewhere on the page.
    const ours = !active || active === this.document.body || this.overlayRef.overlayElement.contains(active)
    this.detach()
    this.overlayRef = null
    this.document.removeEventListener('scroll', this.reposition, true)
    if (ours) this.returnFocus?.focus()
    this.returnFocus = null
  }

  /** Removes the current step's overlay and highlight. */
  private detach(): void {
    this.overlayRef?.dispose()
    this.target?.removeAttribute('data-tour-target')
    this.target?.classList.remove('cn-tour-target')
    this.target = null
  }

  private find(target: string | Element): Element | null {
    if (typeof target !== 'string') return target.isConnected ? target : null
    try {
      return this.document.querySelector(target)
    } catch {
      return null
    }
  }
}

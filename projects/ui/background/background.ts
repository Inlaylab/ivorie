import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core'
import { cn, ivLitShader, ivReducedMotion, type IvShader, type IvShaderFrame } from '@inlaylab/ivorie/core'
import { backgroundShader, type IvBackgroundVariant } from './drawings'

/**
 * A slow drawing behind its content, in the theme's colors (`--iv-light`, `--iv-light-2`). It has a pause button,
 * stops off screen and in a hidden tab, and stands still under reduced motion. Without WebGL, and on the server,
 * a soft wash of the same colors shows. Each one takes a WebGL context: keep it to one or two per page.
 */
@Component({
  selector: 'iv-background',
  host: {
    'data-slot': 'background',
    '[attr.data-variant]': 'variant()',
    '[attr.data-live]': 'live() ? "" : null',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- A new canvas per drawing: a canvas keeps its first context, and that one is gone after a change. -->
    @for (v of [variant()]; track v) {
      <canvas
        #canvas
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 -z-10 size-full border-0 border-(--iv-light-2) text-(--iv-light) transition-[color,border-color] duration-1"
      ></canvas>
    }
    <ng-content />
    @if (live() && moves()) {
      <button
        type="button"
        data-slot="background-pause"
        class="cn-background-pause absolute right-1 bottom-1 grid size-11 place-items-center outline-none"
        [attr.aria-label]="pauseLabel()"
        [attr.aria-pressed]="paused()"
        (click)="toggle()"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" class="size-3.5" fill="currentColor">
          <path [attr.d]="paused() ? 'M7 4l13 8-13 8z' : 'M6 4h4v16H6zm8 0h4v16h-4z'" />
        </svg>
      </button>
    }
  `,
})
export class IvBackground {
  readonly variant = input<IvBackgroundVariant>('dots')
  /** Name of the pause button. */
  readonly pauseLabel = input('Pause animation')
  readonly class = input('')

  protected readonly live = signal(false)
  protected readonly moves = signal(true)
  protected readonly paused = signal(false)
  protected readonly classes = computed(() => cn('cn-background relative isolate block overflow-hidden', this.class()))

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas')
  private shader: IvShader | null = null
  /** Seconds drawn so far. It starts late, so the still frame is not the empty first one. */
  private elapsed = 20
  private last = 0
  /** Where the pointer is, from -0.5 to 0.5, and where the drawing follows it to. */
  private readonly at = [0.2, 0.2]
  private to = [0.2, 0.2]

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement
    const destroyed = inject(DestroyRef)
    afterRenderEffect((onCleanup) => {
      const canvas = this.canvas().nativeElement
      const shader = ivLitShader(canvas, backgroundShader(this.variant()), (f) => this.frame(f), () => this.live.set(false))
      this.shader = shader
      this.moves.set(!ivReducedMotion(canvas.ownerDocument))
      this.live.set(!!shader)
      onCleanup(() => shader?.destroy())
    })
    afterNextRender(() => {
      const move = (e: PointerEvent) => {
        const box = host.getBoundingClientRect()
        this.to = [(e.clientX - box.left) / box.width - 0.5, 0.5 - (e.clientY - box.top) / box.height]
      }
      host.addEventListener('pointermove', move)
      destroyed.onDestroy(() => host.removeEventListener('pointermove', move))
    })
  }

  private frame({ set, time, still }: IvShaderFrame): boolean {
    const runs = !this.paused() && !still
    if (runs) {
      // A long gap (off screen, hidden tab) counts as one frame, so nothing jumps.
      if (this.last) this.elapsed += Math.min(time - this.last, 0.05)
      this.at.forEach((v, i) => (this.at[i] += (this.to[i] - v) * 0.06))
    }
    this.last = runs ? time : 0
    set('u_time', this.elapsed)
    set('u_pointer', ...this.at)
    return runs
  }

  protected toggle(): void {
    this.paused.update((p) => !p)
    this.shader?.redraw()
  }
}

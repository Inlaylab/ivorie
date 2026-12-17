import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core'
import { cn, ivWhileVisible } from '@inlaylab/ivorie/core'

/**
 * A light that runs round the border of its box, to show that something is working: an agent run, a build, an
 * upload. Put it inside a `relative` box and bind `active` to that state. It stops off screen, and under reduced
 * motion the border is lit and still. Say the state in text too.
 */
@Component({
  selector: 'iv-border-beam',
  host: {
    'data-slot': 'border-beam',
    'aria-hidden': 'true',
    '[attr.data-active]': 'active() ? "" : null',
    '[attr.data-paused]': 'visible() ? null : ""',
    '[style.--iv-beam-duration]': 'duration() + "s"',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
})
export class IvBorderBeam {
  readonly active = input(true, { transform: booleanAttribute })
  /** Seconds for one lap. */
  readonly duration = input(4, { transform: numberAttribute })
  readonly class = input('')

  protected readonly visible = signal(true)
  protected readonly classes = computed(() =>
    cn('cn-border-beam iv-beam pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 data-active:opacity-100', this.class()),
  )

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement
    const destroyed = inject(DestroyRef)
    afterNextRender(() => destroyed.onDestroy(ivWhileVisible(host, (v) => this.visible.set(v))))
  }
}

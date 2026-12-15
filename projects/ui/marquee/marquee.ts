import { NgTemplateOutlet } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  TemplateRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core'
import { cn, ivWhileVisible } from '@inlaylab/ivorie/core'

/**
 * A row that scrolls on and on, for logos and quotes. Put the row in an `<ng-template>`: it is drawn twice for a
 * seamless loop. It stops on hover, on focus inside, off screen and by its button. Under reduced motion it does
 * not move and the row wraps.
 */
@Component({
  selector: 'iv-marquee',
  imports: [NgTemplateOutlet],
  host: {
    'data-slot': 'marquee',
    role: 'group',
    '[attr.data-paused]': 'stopped() || !visible() ? "" : null',
    '[attr.data-reverse]': 'reverse() ? "" : null',
    '[style.--iv-marquee-duration]': 'duration() + "s"',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (copy of [false, true]; track copy) {
      <div
        data-slot="marquee-content"
        [attr.aria-hidden]="copy || null"
        [attr.inert]="copy ? '' : null"
        [class]="copy ? track + ' motion-reduce:hidden' : track"
      >
        <ng-container [ngTemplateOutlet]="content()" />
      </div>
    }
    <button
      type="button"
      data-slot="marquee-pause"
      class="cn-marquee-pause absolute right-0 bottom-0 grid size-11 place-items-center opacity-0 outline-none group-hover/marquee:opacity-100 focus-visible:opacity-100 motion-reduce:hidden pointer-coarse:opacity-100"
      [attr.aria-label]="pauseLabel()"
      [attr.aria-pressed]="stopped()"
      (click)="stopped.set(!stopped())"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" class="size-3.5" fill="currentColor">
        <path [attr.d]="stopped() ? 'M7 4l13 8-13 8z' : 'M6 4h4v16H6zm8 0h4v16h-4z'" />
      </svg>
    </button>
  `,
})
export class IvMarquee {
  /** Seconds for one full pass. */
  readonly duration = input(30, { transform: numberAttribute })
  readonly reverse = input(false, { transform: booleanAttribute })
  /** Name of the pause button. */
  readonly pauseLabel = input('Pause scrolling')
  readonly class = input('')

  protected readonly content = contentChild.required(TemplateRef)
  protected readonly stopped = signal(false)
  protected readonly visible = signal(true)
  protected readonly track =
    'flex min-w-full shrink-0 items-center justify-around gap-(--iv-marquee-gap) animate-[iv-marquee_var(--iv-marquee-duration)_linear_infinite] group-hover/marquee:[animation-play-state:paused] group-focus-within/marquee:[animation-play-state:paused] group-data-paused/marquee:[animation-play-state:paused] group-data-reverse/marquee:[animation-direction:reverse] motion-reduce:animate-none motion-reduce:flex-wrap'
  protected readonly classes = computed(() =>
    cn('cn-marquee group/marquee relative flex gap-(--iv-marquee-gap) overflow-hidden', this.class()),
  )

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement
    const destroyed = inject(DestroyRef)
    afterNextRender(() => destroyed.onDestroy(ivWhileVisible(host, (v) => this.visible.set(v))))
  }
}

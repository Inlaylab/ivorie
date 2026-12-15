import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, numberAttribute } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'

/**
 * Text that fades in word by word, or letter by letter. When the text grows, as a streamed answer does, only the
 * new part fades in. Screen readers read the whole string. Under reduced motion it shows at once.
 */
@Component({
  selector: 'iv-text-reveal',
  host: { 'data-slot': 'text-reveal', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="sr-only">{{ text() }}</span><span aria-hidden="true">@for (part of parts(); track $index) {<span
        data-slot="text-reveal-part"
        class="fill-mode-both motion-safe:animate-in motion-safe:fade-in duration-500"
        [style.animation-delay.ms]="delay($index)"
        >{{ part }}</span
      >}</span>`,
})
export class IvTextReveal {
  readonly text = input.required<string>()
  readonly by = input<'word' | 'letter'>('word')
  /** Milliseconds between one part and the next. */
  readonly stagger = input(30, { transform: numberAttribute })
  readonly class = input('')

  protected readonly parts = computed(() =>
    this.by() === 'word' ? (this.text().match(/\S+\s*/g) ?? []) : Array.from(this.text()),
  )
  // How many parts were there before the last change: the stagger starts after them.
  private readonly shown = linkedSignal<number, number>({
    source: () => this.parts().length,
    computation: (length, previous) => (previous && length >= previous.source ? previous.source : 0),
  })
  protected readonly classes = computed(() => cn('whitespace-pre-wrap', this.class()))

  protected delay(index: number): number {
    return Math.max(0, index - this.shown()) * this.stagger()
  }
}

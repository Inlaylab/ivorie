import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { LookMessage, ReadyMessage } from './preview';

export type PreviewWidth = 'desktop' | 'tablet' | 'mobile';

/** Frame widths, in picker order. Tablet and mobile are common device widths in CSS pixels. */
export const PREVIEW_WIDTHS: { value: PreviewWidth; label: string; css: string }[] = [
  { value: 'desktop', label: 'Desktop', css: '100%' },
  { value: 'tablet', label: 'Tablet', css: '768px' },
  { value: 'mobile', label: 'Mobile', css: '390px' },
];

/**
 * A /preview page in an iframe, in a look. The path loads once per path; look changes go in by
 * postMessage, so picking a color never reloads the frame or loses its scroll and open dialogs.
 * The frame says when it listens; the look is sent again then, so none is lost while it loads.
 */
@Component({
  selector: 'docs-preview-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex justify-center' },
  template: `
    <iframe
      #frame
      class="bg-background h-full max-w-full transition-[width] duration-200 motion-reduce:transition-none"
      [title]="label()"
      [style.width]="css()"
      (load)="send()"
    ></iframe>
  `,
})
export class PreviewFrame {
  /** A same-origin path, e.g. `preview/scene/team`. Never user input: the docs build these. */
  readonly path = input.required<string>();
  /** The preset share code. Not required: an inserted iframe can fire load before inputs are set. */
  readonly code = input('');
  readonly width = input<PreviewWidth>('desktop');
  readonly label = input.required<string>();
  /** Asks the page to hide its scrollbar, for a frame shown as a picture. It still scrolls. */
  readonly bare = input(false, { transform: booleanAttribute });
  /** Asks the page to sweep a new theme in from the left, in place of the fade. For the Home hero. */
  readonly sweep = input(false, { transform: booleanAttribute });

  private readonly frame = viewChild.required<ElementRef<HTMLIFrameElement>>('frame');
  private readonly win = isPlatformBrowser(inject(PLATFORM_ID)) ? inject(DOCUMENT).defaultView : null;

  protected readonly css = computed(() => PREVIEW_WIDTHS.find((w) => w.value === this.width())!.css);
  /** The code is read untracked: a look change must not reload the frame. */
  private readonly src = computed(() => `${this.path()}?preset=${untracked(this.code)}${this.bare() ? '&bare=1' : ''}${this.sweep() ? '&sweep=1' : ''}`);

  constructor() {
    // Set by hand, not bound: hydration writes every binding again, and writing an iframe's src loads
    // its page again, even the same URL. The server render has already put this src in place.
    effect(() => {
      const frame = this.frame().nativeElement;
      const src = this.src();
      if (frame.getAttribute('src') !== src) frame.setAttribute('src', src);
    });
    effect(() => {
      this.code();
      untracked(() => this.send());
    });
    const win = this.win;
    if (!win) return;
    const onMessage = (e: MessageEvent<Partial<ReadyMessage>>) => {
      const frame = this.frame().nativeElement.contentWindow;
      if (e.origin === win.location.origin && frame && e.source === frame && e.data?.type === 'ivorie-preview-ready') this.send();
    };
    win.addEventListener('message', onMessage);
    inject(DestroyRef).onDestroy(() => win.removeEventListener('message', onMessage));
  }

  /** Loads the frame again, in the current look. */
  reload(): void {
    this.frame().nativeElement.contentWindow?.location.reload();
  }

  /** Posts the current look into the frame. Also runs on load, in case the frame missed a message. */
  protected send(): void {
    if (!this.win || !this.code()) return;
    const message: LookMessage = { type: 'ivorie-look', preset: this.code() };
    this.frame().nativeElement.contentWindow?.postMessage(message, this.win.location.origin);
  }
}

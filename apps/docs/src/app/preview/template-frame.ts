import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PlaygroundLook } from '../playground/playground-look';
import { Appearance, type ColorMode } from '../shell/appearance';
import { Thumb } from '../ui/thumb';
import { PREVIEW_WIDTHS, type PreviewWidth } from './preview-frame';

/** Where a template saves light or dark: the default key of iv-theme-switcher. The demos share the site's storage. */
const MODE_KEY = 'iv-theme';

/**
 * A template's live demo in an iframe, in a look. The demo is a separate app on the same origin and knows nothing
 * of this, so the look goes on its <body> from here. Light and dark follow the site; the template's own switch
 * changes the site too.
 */
@Component({
  selector: 'docs-template-frame',
  imports: [Thumb],
  providers: [PlaygroundLook],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex justify-center' },
  template: `
    @if (missing()) {
      <docs-thumb kind="template" [name]="name()" class="!aspect-auto h-full w-full" />
    } @else {
      <iframe
        #frame
        loading="lazy"
        class="bg-background h-full max-w-full transition-[width] duration-200 motion-reduce:transition-none"
        [title]="label()"
        [style.width]="css()"
        (load)="show()"
      ></iframe>
    }
  `,
})
export class TemplateFrame {
  /** A name from TEMPLATES. */
  readonly name = input.required<string>();
  /** The preset share code. */
  readonly code = input('');
  readonly width = input<PreviewWidth>('desktop');
  readonly label = input.required<string>();

  private readonly look = inject(PlaygroundLook);
  private readonly appearance = inject(Appearance);
  private readonly frame = viewChild<ElementRef<HTMLIFrameElement>>('frame');
  private readonly page = signal<Document | null>(null);
  /** The demos are built for the deployed site; locally `npm run start:demo` runs one. The picture shows without them. */
  protected readonly missing = linkedSignal({ source: this.name, computation: () => false });
  protected readonly css = computed(() => PREVIEW_WIDTHS.find((w) => w.value === this.width())!.css);

  constructor() {
    const win = isPlatformBrowser(inject(PLATFORM_ID)) ? inject(DOCUMENT).defaultView : null;
    // Before the address is set below: the template reads the saved mode before its first paint.
    effect(() => {
      const mode = this.appearance.dark() ? 'dark' : 'light';
      const html = this.page()?.documentElement;
      if (!win) return;
      try {
        win.localStorage.setItem(MODE_KEY, JSON.stringify({ mode, theme: '' }));
      } catch {
        // Storage blocked: the class below still sets the mode.
      }
      if (!html) return;
      html.classList.toggle('dark', mode === 'dark');
      html.style.colorScheme = mode;
    });
    effect(() => this.look.load(this.code()));
    // Set by hand, not bound: see PreviewFrame.
    effect(() => {
      const frame = this.frame()?.nativeElement;
      const src = `demo/${this.name()}/`;
      if (!frame) return;
      if (frame.getAttribute('src') !== src) frame.setAttribute('src', src);
      // A frame from the server render can load before this code runs: its load event is gone by now.
      else if (win && frame.contentDocument?.readyState === 'complete') this.show();
    });
    if (!win) return;
    const onStorage = (e: StorageEvent) => {
      if (e.key !== MODE_KEY) return;
      try {
        const { mode } = JSON.parse(e.newValue ?? '{}') as { mode?: ColorMode };
        if (mode === 'light' || mode === 'dark' || mode === 'system') this.appearance.setMode(mode);
      } catch {
        // Not a saved mode.
      }
    };
    win.addEventListener('storage', onStorage);
    inject(DestroyRef).onDestroy(() => win.removeEventListener('storage', onStorage));
  }

  /** Puts the look on the loaded page. A page that is not a template (no demo built) gives the picture. */
  protected show(): void {
    const page = this.frame()?.nativeElement.contentDocument;
    if (page?.URL === 'about:blank') return;
    if (!page?.querySelector('app-root') || page.querySelector('.docs-shell')) return this.missing.set(true);
    this.look.attach(page.body);
    this.page.set(page);
  }
}

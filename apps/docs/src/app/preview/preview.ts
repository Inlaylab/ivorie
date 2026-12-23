import { ChangeDetectionStrategy, Component, DOCUMENT, DestroyRef, afterNextRender, computed, inject, resource } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { OverlayContainer } from '@angular/cdk/overlay';
import { Meta } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { BLOCKS } from '../../generated/blocks';
import { DEMOS } from '../../generated/demos';
import { PREVIEW_ICONS, PlaygroundLook } from '../playground/playground-look';
import { SCENES } from '../playground/scenes';
import { SceneShowcase } from '../playground/scenes/showcase';
import { SceneWall } from '../playground/scenes/wall';
import { type KeyMessage, shortcutKey } from './keys';

/** What the parent page posts when its look changes. Same origin only. */
export interface LookMessage {
  type: 'ivorie-look';
  preset: string;
}

/** What the frame posts to its parent once it listens: the parent answers with its current look. */
export interface ReadyMessage {
  type: 'ivorie-preview-ready';
}

/**
 * One scene, alone in the page: the playground shows it in an iframe. The look goes on <body> and the
 * overlay container, in place of the site style, so nothing of the site leaks in. The first look comes
 * from `?preset=`, later ones from the parent by postMessage, dark mode by the storage event (Appearance).
 * Once it listens, it says so: a look picked while the frame was still loading is sent again.
 */
@Component({
  selector: 'docs-preview',
  imports: [NgComponentOutlet, SceneShowcase, SceneWall],
  providers: [PlaygroundLook, PREVIEW_ICONS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // A block is a whole page: no stage padding or dots around it. A demo sits in the middle, for its thumbnail.
  host: { '[class]': 'classes()' },
  template: `
    @switch (scene()) {
      @case ('wall') {
        <docs-scene-wall />
      }
      @case ('showcase') {
        <docs-scene-showcase />
      }
      @default {
        @if (demoLoader()) {
          @if (demo.value(); as d) {
            <div class="docs-demo w-full max-w-md *:grid *:w-full *:grid-cols-1 *:justify-items-center">
              <ng-container *ngComponentOutlet="d" />
            </div>
          }
        } @else if (blockEntry()) {
          @if (block.value(); as b) {
            <ng-container *ngComponentOutlet="b" />
          }
        } @else {
          <p class="text-muted-foreground text-sm">Unknown preview.</p>
        }
      }
    }
  `,
})
export default class PreviewPage {
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.paramMap.pipe(map((p) => ({ kind: p.get('kind'), name: p.get('name') }))));
  protected readonly scene = computed(() => {
    const p = this.params();
    return p?.kind === 'scene' ? SCENES.find((s) => s.value === p.name)?.value : undefined;
  });
  protected readonly blockEntry = computed(() => {
    const p = this.params();
    return p?.kind === 'block' ? BLOCKS.find((b) => b.name === p.name) : undefined;
  });
  protected readonly demoLoader = computed(() => {
    const p = this.params();
    return p?.kind === 'demo' ? DEMOS[p.name ?? ''] : undefined;
  });
  protected readonly demo = resource({ params: () => this.demoLoader(), loader: ({ params }) => params() });
  protected readonly classes = computed(() => {
    if (this.blockEntry()) return 'block min-h-svh bg-background';
    if (this.demoLoader()) return 'flex min-h-svh items-center justify-center overflow-hidden bg-background p-6';
    // The Home hero's wall: one screen that never scrolls.
    if (this.scene() === 'showcase') return 'docs-stage block h-svh overflow-hidden';
    return 'docs-stage block min-h-svh p-4 sm:p-6 lg:p-8 2xl:p-10';
  });
  /** The block's page component, loaded lazily (the server waits for it). */
  protected readonly block = resource({ params: () => this.blockEntry(), loader: ({ params }) => params.load() });

  constructor() {
    const look = inject(PlaygroundLook);
    const doc = inject(DOCUMENT);
    const overlays = inject(OverlayContainer);
    const destroy = inject(DestroyRef);
    inject(Meta).updateTag({ name: 'robots', content: 'noindex' });
    afterNextRender(() => {
      look.attach(doc.body);
      look.attach(overlays.getContainerElement());
      look.load(this.route.snapshot.queryParamMap.get('preset'));
      if (this.route.snapshot.queryParamMap.has('bare')) doc.documentElement.style.scrollbarWidth = 'none';
      // Site CSS sweeps the stage's theme change in from the left under this class.
      if (this.route.snapshot.queryParamMap.has('sweep')) doc.documentElement.classList.add('docs-sweep');
      const win = doc.defaultView!;
      const onMessage = (e: MessageEvent<Partial<LookMessage>>) => {
        if (e.origin !== win.location.origin || e.data?.type !== 'ivorie-look' || typeof e.data.preset !== 'string') return;
        look.load(e.data.preset);
      };
      win.addEventListener('message', onMessage);
      destroy.onDestroy(() => win.removeEventListener('message', onMessage));
      // A block's "#" and "#section" links: the page's base href of / would resolve them to the site home, in the frame.
      const onClick = (e: MouseEvent) => {
        const href = (e.target as Element | null)?.closest?.('a[href^="#"]')?.getAttribute('href');
        if (href == null) return;
        e.preventDefault();
        if (href.length > 1) doc.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView();
      };
      doc.addEventListener('click', onClick);
      destroy.onDestroy(() => doc.removeEventListener('click', onClick));
      // A click in the frame keeps keys here: pass the shortcuts up, so the playground's still work.
      const onKey = (e: KeyboardEvent) => {
        const key = shortcutKey(e);
        if (key) win.parent.postMessage({ type: 'ivorie-preview-key', key } satisfies KeyMessage, win.location.origin);
      };
      doc.addEventListener('keydown', onKey);
      destroy.onDestroy(() => doc.removeEventListener('keydown', onKey));
      const ready: ReadyMessage = { type: 'ivorie-preview-ready' };
      win.parent.postMessage(ready, win.location.origin);
    });
  }
}

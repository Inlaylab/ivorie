import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Meta } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_TABS_IMPORTS } from '@inlaylab/ivorie/tabs';
import { map } from 'rxjs';
import { BLOCKS } from '../../generated/blocks';
import { ThemePicker } from '../playground/theme-picker';
import { PREVIEW_ICONS, PlaygroundLook } from '../playground/playground-look';
import { PREVIEW_WIDTHS, PreviewFrame, type PreviewWidth } from '../preview/preview-frame';
import { Command } from '../ui/command';
import { CopyButton } from '../ui/copy-button';
import { BlockCode } from './block-code';
import NotFoundPage from './not-found';
import { IVORIE } from '../../generated/cli';

/** What the login and sign-up blocks take and give. */
const AUTH_API = [
  { name: 'pending', kind: 'input', type: 'boolean', text: 'Disables the form while your request runs.' },
  { name: 'error', kind: 'input', type: 'string | null', text: 'Shown in an alert above the fields.' },
  { name: 'submitted', kind: 'output', type: 'LoginValue | SignupValue', text: 'The valid form value. Only valid forms submit.' },
  { name: 'provider', kind: 'output', type: "'google' | 'github' | 'apple'", text: 'The social button that was clicked.' },
];

/** `/blocks/:name`: the block live in a frame, in the look you pick, its files and the install command. */
@Component({
  selector: 'docs-block',
  imports: [RouterLink, IvButton, IV_TABS_IMPORTS, ThemePicker, PreviewFrame, Command, CopyButton, BlockCode, NotFoundPage],
  providers: [PlaygroundLook, PREVIEW_ICONS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @if (entry(); as b) {
      <div class="docs-rail px-(--docs-gutter) pt-8">
        <a routerLink="/blocks" class="text-muted-foreground hover:text-(--brand) inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline">All blocks</a>
        <header class="mt-2 flex flex-wrap items-end justify-between gap-6">
          <div class="max-w-2xl">
            <h1 class="docs-title">{{ b.title }}</h1>
            <p class="text-muted-foreground mt-4 text-pretty">{{ b.description }}</p>
          </div>
          <div class="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <docs-command data-testid="command" class="w-full sm:w-auto sm:max-w-sm" [command]="command()" />
            <docs-copy-button [text]="prompt()" label="Copy prompt" [showLabel]="true" />
          </div>
        </header>
      </div>
      <!-- The bar and the screen run to both edges of the window: nothing of the site frames the block. -->
      <iv-tabs defaultValue="preview" class="mt-8 min-w-0 gap-0">
        <div data-testid="preview-bar" class="docs-pane">
          <div class="docs-rail flex flex-wrap items-center gap-2 px-(--docs-gutter) py-3">
            <iv-tabs-list aria-label="View">
              <iv-tabs-trigger value="preview">Preview</iv-tabs-trigger>
              <iv-tabs-trigger value="code">Code</iv-tabs-trigger>
            </iv-tabs-list>
            <docs-theme-picker [look]="look" name="block" dropdown class="w-40 max-sm:min-w-0 max-sm:flex-1" />
            <div class="ml-auto flex items-center gap-1">
              <a ivButton variant="ghost" size="icon-sm" [href]="'view/block/' + b.name + '?preset=' + look.code()" target="_blank" rel="noopener" [attr.aria-label]="'Open ' + b.title + ' in a new tab'" title="Open in a new tab" data-testid="open">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                </svg>
              </a>
              <button ivButton type="button" variant="ghost" size="icon-sm" [attr.aria-label]="'Reload ' + b.title" title="Reload" (click)="frame()?.reload()" data-testid="reload">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" />
                </svg>
              </button>
            </div>
            <div role="radiogroup" aria-label="Preview width" class="docs-seg hidden md:flex">
              @for (w of widths; track w.value) {
                <label>
                  <input type="radio" class="sr-only" name="block-width" [value]="w.value" [checked]="width() === w.value" (change)="width.set(w.value)" />
                  {{ w.label }}
                </label>
              }
            </div>
            </div>
          </div>
        <iv-tabs-content value="preview">
          <!-- The screen as a window on the pane: its edge shows where the block ends. -->
          <div data-testid="preview-pane" class="docs-pane px-(--docs-gutter) pt-8">
            <div class="docs-window">
              <docs-preview-frame class="h-[max(40rem,calc(100svh-var(--header-height)-6rem))]" [path]="'preview/block/' + b.name" [code]="look.code()" [width]="width()" [label]="b.title + ' preview'" />
            </div>
          </div>
        </iv-tabs-content>
        <iv-tabs-content value="code">
          <docs-block-code class="docs-rail" [entry]="b" maxHeight="none" />
        </iv-tabs-content>
      </iv-tabs>

      @if (auth()) {
        <section data-testid="api" class="docs-rail grid gap-x-16 gap-y-8 px-(--docs-gutter) pt-20 md:pt-32 lg:grid-cols-[22rem_minmax(0,1fr)]" aria-labelledby="block-api">
          <h2 id="block-api" class="docs-section-title">Inputs and outputs</h2>
          <dl class="flex max-w-3xl flex-col gap-6">
            @for (a of api; track a.name) {
              <div>
                <dt class="flex flex-wrap gap-x-4 font-mono text-sm">
                  <span class="text-foreground">{{ a.name }}</span>
                  <span class="text-muted-foreground">{{ a.kind }}</span>
                  <span class="text-muted-foreground">{{ a.type }}</span>
                </dt>
                <dd class="mt-1 text-pretty">{{ a.text }}</dd>
              </div>
            }
          </dl>
        </section>
      }
    } @else {
      <docs-not-found />
    }
  `,
})
export default class BlockPage {
  protected readonly look = inject(PlaygroundLook);
  private readonly name = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('name'))));
  protected readonly entry = computed(() => BLOCKS.find((b) => b.name === this.name()));
  protected readonly command = computed(() => `${IVORIE} add ${this.entry()?.name}`);
  protected readonly prompt = computed(
    () => `Add the ${this.entry()?.title} block from Ivorie to this Angular app. Run \`${this.command()}\`, then put it on a page and connect it to real data.`,
  );
  protected readonly frame = viewChild(PreviewFrame);
  protected readonly auth = computed(() => /^(login|signup)-/.test(this.entry()?.name ?? ''));
  protected readonly api = AUTH_API;
  protected readonly widths = PREVIEW_WIDTHS;
  protected readonly width = signal<PreviewWidth>('desktop');

  constructor() {
    const meta = inject(Meta);
    effect(() => {
      const b = this.entry();
      if (b) meta.updateTag({ name: 'description', content: b.description });
    });
  }
}

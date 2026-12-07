import { ChangeDetectionStrategy, Component, computed, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvSkeleton } from '@inlaylab/ivorie/skeleton';
import type { BlockEntry } from '../content/types';
import { PREVIEW_WIDTHS, PreviewFrame, type PreviewWidth } from '../preview/preview-frame';
import { Command } from '../ui/command';
import { BlockCode } from './block-code';
import { IVORIE } from '../../generated/cli';

type View = 'preview' | 'code';

/** One block on /blocks: a toolbar, then the live block (loaded when it scrolls near) or its files. */
@Component({
  selector: 'docs-block-showcase',
  imports: [RouterLink, IvButton, IvSkeleton, PreviewFrame, Command, BlockCode],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Each block opens with the rails' divider and + marks.
  host: { class: 'docs-sec flex flex-col gap-3 pt-8 pb-16' },
  template: `
    @let b = entry();
    <div class="min-w-0">
      <h2 class="font-display text-foreground text-xl font-medium tracking-[-0.02em]" [id]="b.name + '-title'">
        <a [routerLink]="['/blocks', b.name]" class="hover:underline underline-offset-4">{{ b.title }}</a>
      </h2>
      <p class="text-muted-foreground text-sm text-pretty">{{ b.description }}</p>
    </div>
    <!-- Two groups: how you look at it on the left, what you do with it on the right. -->
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <div role="radiogroup" aria-label="View" class="docs-seg flex">
          @for (v of views; track v.value) {
            <label>
              <input type="radio" class="sr-only" [name]="b.name + '-view'" [value]="v.value" [checked]="view() === v.value" (change)="view.set(v.value)" />
              {{ v.label }}
            </label>
          }
        </div>
        @if (view() === 'preview') {
          <div role="radiogroup" aria-label="Preview width" class="docs-seg hidden md:flex">
            @for (w of widths; track w.value) {
              <label>
                <input type="radio" class="sr-only" [name]="b.name + '-width'" [value]="w.value" [checked]="width() === w.value" (change)="width.set(w.value)" />
                {{ w.label }}
              </label>
            }
          </div>
        }
      </div>
      <div class="flex min-w-0 flex-1 items-center justify-end gap-1">
        @if (view() === 'preview') {
          <a ivButton variant="ghost" size="icon-sm" class="rounded-full" [href]="openHref()" target="_blank" rel="noopener" [attr.aria-label]="'Open ' + b.title + ' in a new tab'" [title]="'Open in a new tab'" data-testid="open">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            </svg>
          </a>
          <button ivButton type="button" variant="ghost" size="icon-sm" class="rounded-full" [attr.aria-label]="'Reload ' + b.title" [title]="'Reload'" (click)="frame()?.reload()" data-testid="reload">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" />
            </svg>
          </button>
        }
        <docs-command data-testid="command" class="min-w-0 max-w-xs" [command]="command()" />
      </div>
    </div>

    @if (view() === 'preview') {
      <div data-testid="preview-pane" class="docs-pane p-1.5">
        @defer (on viewport) {
          <docs-preview-frame [class]="height()" [path]="'preview/block/' + b.name" [code]="code()" [width]="width()" [label]="b.title + ' preview'" />
        } @placeholder {
          <iv-skeleton [class]="height() + ' w-full rounded-none'" />
        }
      </div>
    } @else {
      <docs-block-code [entry]="b" maxHeight="42rem" />
    }
  `,
})
export class BlockShowcase {
  readonly entry = input.required<BlockEntry>();
  /** The preset share code the preview shows. */
  readonly code = input.required<string>();

  protected readonly frame = viewChild(PreviewFrame);
  protected readonly views: { value: View; label: string }[] = [
    { value: 'preview', label: 'Preview' },
    { value: 'code', label: 'Code' },
  ];
  protected readonly view = signal<View>('preview');
  protected readonly widths = PREVIEW_WIDTHS;
  protected readonly width = signal<PreviewWidth>('desktop');
  /** Forms are small: a shorter frame, less empty page around them. App shells get the full height. */
  protected readonly height = computed(() => (['Login', 'Sign up'].includes(this.entry().group) ? 'h-[36rem]' : 'h-[42rem]'));
  protected readonly command = computed(() => `${IVORIE} add ${this.entry().name}`);
  protected readonly openHref = computed(() => `preview/block/${this.entry().name}?preset=${this.code()}`);
}

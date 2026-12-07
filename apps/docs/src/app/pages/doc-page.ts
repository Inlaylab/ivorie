import { ChangeDetectionStrategy, Component, DOCUMENT, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight } from '@ng-icons/lucide';
import { PAGES } from '../../generated/pages';
import { Toc } from '../shell/toc';
import { CopyButton } from '../ui/copy-button';
import { DemoFrame } from '../ui/demo-frame';
import { InstallTabs } from '../ui/install-tabs';
import { TrustedHtmlPipe } from '../ui/trusted-html.pipe';
import NotFoundPage from './not-found';
import type { DocPageData } from './doc-page.resolver';
import { PageHeader } from '../ui/page-header';
import { Command } from '../ui/command';

@Component({
  selector: 'docs-doc-page',
  imports: [PageHeader, Command, RouterLink, Toc, CopyButton, DemoFrame, InstallTabs, TrustedHtmlPipe, NotFoundPage, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (page(); as resolved) {
    @let p = resolved.page;
    <div class="flex gap-12">
      <article class="min-w-0 max-w-3xl flex-1">
        <docs-page-header class="mb-8" [heading]="p.title" [lead]="p.description">
          @if (p.entry) {
            <docs-command actions data-entry class="max-w-full" [command]="importLine(p.entry)" [prompt]="false" label="Copy import line" />
          }
          <!-- The page as plain Markdown (built to docs/<slug>.md), for pasting into an AI chat. -->
          <docs-copy-button actions data-copy-page [text]="markdown" label="Copy as Markdown" [showLabel]="true" />
        </docs-page-header>

        <!-- Below xl the side table of contents is hidden: the same links fold up here. -->
        @if (p.toc.length) {
          <details data-toc class="mb-8 border-y xl:hidden">
            <summary class="text-foreground flex min-h-10 cursor-pointer items-center text-sm font-medium max-md:min-h-11">On this page</summary>
            <div class="pb-3"><docs-toc [items]="p.toc" [titled]="false" /></div>
          </details>
        }

        <!-- Keyed by slug: a new page rebuilds every segment instead of reusing frames by index. -->
        @for (r of [resolved]; track r.page.slug) {
          @for (seg of r.page.segments; track $index) {
            @if (seg.kind === 'html') {
              <div class="docs-prose prose dark:prose-invert max-w-none" [innerHTML]="seg.html | trustedHtml"></div>
            } @else if (seg.kind === 'install') {
              <docs-install [slug]="seg.slug" [entry]="seg.entry" />
            } @else {
              <docs-demo-frame [demo]="r.demos[seg.name]" [source]="r.page.demos[seg.name]" />
            }
          }
        }

        <!-- Two cells split by a hairline: the grid's 1px gap shows the line color behind them. -->
        <nav aria-label="Pages" class="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-(--docs-line) text-sm">
          @if (prev(); as prev) {
            <a [routerLink]="['/docs', prev.slug]" class="hover:bg-muted focus-visible:ring-ring flex flex-col gap-1 bg-(--docs-ground) p-4 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset">
              <span class="text-muted-foreground inline-flex items-center gap-1"><ng-icon [svg]="chevronLeft" size="16" />Previous</span>
              <span class="text-foreground font-medium">{{ prev.title }}</span>
            </a>
          } @else {
            <span class="bg-(--docs-ground)"></span>
          }
          @if (next(); as next) {
            <a [routerLink]="['/docs', next.slug]" class="hover:bg-muted focus-visible:ring-ring flex flex-col items-end gap-1 bg-(--docs-ground) p-4 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset">
              <span class="text-muted-foreground inline-flex items-center gap-1">Next<ng-icon [svg]="chevronRight" size="16" /></span>
              <span class="text-foreground font-medium">{{ next.title }}</span>
            </a>
          } @else {
            <span class="bg-(--docs-ground)"></span>
          }
        </nav>
      </article>

      <aside class="hidden w-56 shrink-0 xl:block">
        <div class="no-scrollbar sticky top-[calc(var(--header-height)+2rem)] max-h-[calc(100svh-var(--header-height)-4rem)] overflow-y-auto">
          <docs-toc [items]="p.toc" />
        </div>
      </aside>
    </div>
    } @else {
      <docs-not-found />
    }
  `,
})
export default class DocPageView {
  protected readonly chevronLeft = lucideChevronLeft;
  protected readonly chevronRight = lucideChevronRight;
  protected readonly importLine = (entry: string) => `import { … } from '${entry}'`;

  readonly page = input.required<DocPageData | null>();

  private readonly index = computed(() => PAGES.findIndex((e) => e.slug === this.page()?.page.slug));
  protected readonly prev = computed(() => PAGES[this.index() - 1] ?? null);
  protected readonly next = computed(() => PAGES[this.index() + 1] ?? null);

  private readonly doc = inject(DOCUMENT);
  /** Fetched on click, so the Markdown never adds to the page's own load. */
  protected readonly markdown = async (): Promise<string> => {
    const res = await fetch(new URL(`docs/${this.page()?.page.slug}.md`, this.doc.baseURI));
    if (!res.ok) throw new Error(`${res.status} ${res.url}`);
    return res.text();
  };
}

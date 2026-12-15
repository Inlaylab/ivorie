import { ChangeDetectionStrategy, Component, DOCUMENT, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { lucideChevronDown } from '@ng-icons/lucide';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_DROPDOWN_MENU_IMPORTS } from '@inlaylab/ivorie/dropdown-menu';
import { PAGES } from '../../generated/pages';
import { Toc } from '../shell/toc';
import { CopyButton } from '../ui/copy-button';
import { DemoFrame } from '../ui/demo-frame';
import { InstallTabs } from '../ui/install-tabs';
import { TrustedHtmlPipe } from '../ui/trusted-html.pipe';
import NotFoundPage from './not-found';
import type { DocPageData } from './doc-page.resolver';
import { PageHeader } from '../ui/page-header';
import { SITE } from '../app.routes';
import { Command } from '../ui/command';

/** The published site: an AI chat reads the page from there, never from a local address. */

@Component({
  selector: 'docs-doc-page',
  imports: [IvButton, IV_DROPDOWN_MENU_IMPORTS, PageHeader, Command, RouterLink, Toc, CopyButton, DemoFrame, InstallTabs, TrustedHtmlPipe, NotFoundPage, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (page(); as resolved) {
    @let p = resolved.page;
    <div class="flex gap-16">
      <article class="min-w-0 flex-1">
        <docs-page-header class="mb-12" [heading]="p.title" [lead]="p.description">
          @if (p.importLine) {
            <docs-command actions data-entry class="max-w-full" [command]="p.importLine" [prompt]="false" label="Copy import line" />
          }
          @if (hasApi()) {
            <a actions ivButton variant="outline" [routerLink]="[]" fragment="api" data-testid="api-jump">API</a>
          }
          <!-- The page as plain Markdown (built to docs/<slug>.md), for pasting into an AI chat. -->
          <docs-copy-button actions data-copy-page [text]="markdown" label="Copy as Markdown" [showLabel]="true" />
          <iv-dropdown-menu actions>
            <button ivButton ivDropdownMenuTrigger type="button" variant="outline" size="icon" class="max-md:relative max-md:after:absolute max-md:after:-inset-2" aria-label="More page actions"><ng-icon [svg]="chevronDown" size="16" /></button>
            <iv-dropdown-menu-content align="end" class="docs-chrome">
              @for (l of links(); track l.label) {
                <iv-dropdown-menu-item><a [href]="l.href" target="_blank" rel="noreferrer">{{ l.label }}</a></iv-dropdown-menu-item>
              }
            </iv-dropdown-menu-content>
          </iv-dropdown-menu>
        </docs-page-header>

        <!-- Below xl the side table of contents is hidden: the same links fold up here. -->
        @if (p.toc.length) {
          <details data-toc class="group docs-pane mb-8 rounded-lg px-4 xl:hidden">
            <summary class="text-foreground flex min-h-10 cursor-pointer list-none items-center justify-between text-sm font-bold max-md:min-h-11 [&::-webkit-details-marker]:hidden">On this page <svg class="text-muted-foreground size-4 transition-transform duration-(--docs-dur) group-open:rotate-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></summary>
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

        <nav aria-label="Pages" class="mt-20 flex flex-wrap justify-between gap-8">
          @if (prev(); as prev) {
            <a [routerLink]="['/docs', prev.slug]" class="hover:text-(--brand) focus-visible:ring-ring flex flex-col gap-1 rounded-lg transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-4">
              <span class="text-sm">Previous</span>
              <span class="font-display text-2xl leading-tight font-bold">{{ prev.title }}</span>
            </a>
          }
          @if (next(); as next) {
            <a [routerLink]="['/docs', next.slug]" class="hover:text-(--brand) focus-visible:ring-ring ml-auto flex flex-col gap-1 rounded-lg text-right transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-4">
              <span class="text-sm">Next</span>
              <span class="font-display text-2xl leading-tight font-bold">{{ next.title }}</span>
            </a>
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
      <!-- Out of the page's own padding: the field meets the header and the window's right edge. -->
      <docs-not-found class="-mx-(--docs-gutter) -mt-8 lg:-mt-10" />
    }
  `,
})
export default class DocPageView {
  protected readonly chevronDown = lucideChevronDown;

  readonly page = input.required<DocPageData | null>();

  /** Daily readers come for the API table, which sits after every example: one click to it. */
  protected readonly hasApi = computed(() => !!this.page()?.page.toc.some((t) => t.id === 'api'));
  private readonly index = computed(() => PAGES.findIndex((e) => e.slug === this.page()?.page.slug));
  protected readonly prev = computed(() => PAGES[this.index() - 1] ?? null);
  protected readonly next = computed(() => PAGES[this.index() + 1] ?? null);

  protected readonly links = computed(() => {
    const path = `docs/${this.page()?.page.slug}.md`;
    const q = encodeURIComponent(`Read ${SITE}${path} so I can ask questions about it.`);
    return [
      { label: 'View as Markdown', href: path },
      { label: 'Open in Claude', href: `https://claude.ai/new?q=${q}` },
      { label: 'Open in ChatGPT', href: `https://chatgpt.com/?q=${q}` },
    ];
  });

  private readonly doc = inject(DOCUMENT);
  /** Fetched on click, so the Markdown never adds to the page's own load. */
  protected readonly markdown = async (): Promise<string> => {
    const res = await fetch(new URL(`docs/${this.page()?.page.slug}.md`, this.doc.baseURI));
    if (!res.ok) throw new Error(`${res.status} ${res.url}`);
    return res.text();
  };
}

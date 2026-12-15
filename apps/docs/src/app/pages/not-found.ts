import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IvButton } from '@inlaylab/ivorie/button';
import { DocsLineLost } from '../ui/line-art/lost';

/** Unknown pages: say so plainly, show a path with a missing segment, and offer the two most likely ways back. */
@Component({
  selector: 'docs-not-found',
  imports: [RouterLink, IvButton, DocsLineLost],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'docs-field-auto docs-field-top @container block' },
  template: `
    <div class="docs-rail grid min-h-[calc(100svh-var(--header-height))] content-center items-center gap-16 px-(--docs-gutter) py-16 @5xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div>
        <h1 class="docs-poster !text-[clamp(3rem,8cqi,7rem)]">This page does not exist</h1>
        <p class="text-muted-foreground mt-8 max-w-[34rem] text-pretty">The link may be old, or the name may be misspelled. Search for it, or start from one of these.</p>
        <div class="mt-8 flex flex-wrap gap-3">
          <a ivButton size="lg" routerLink="/docs/installation" class="h-11 px-6 text-base">Go to installation</a>
          <a ivButton size="lg" variant="outline" routerLink="/docs/components" class="h-11 px-6 text-base">Browse components</a>
          <button ivButton type="button" size="lg" variant="outline" class="h-11 px-6 text-base" (click)="search()">Search the docs</button>
        </div>
      </div>
      <docs-line-lost class="w-full @max-5xl:max-w-sm" />
    </div>
  `,
})
export default class NotFoundPage {
  private readonly doc = inject(DOCUMENT);

  /** The header owns the search dialog and opens it on Ctrl K: send that, rather than a second way to open it. */
  protected search(): void {
    this.doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
  }
}

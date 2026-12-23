import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** The one page header: title, lead and an actions row. Every top-level page opens with it. */
@Component({
  selector: 'docs-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <header>
      <h1 class="docs-title text-foreground scroll-m-24 text-balance">{{ heading() }}</h1>
      @if (lead()) {
        <p data-slot="page-header-lead" class="text-muted-foreground mt-4 max-w-[60ch] leading-relaxed text-pretty">{{ lead() }}</p>
      }
      <div data-slot="page-header-actions" class="mt-6 flex flex-wrap items-center gap-2 empty:hidden"><ng-content select="[actions]" /></div>
    </header>
  `,
})
export class PageHeader {
  /** Not `title`: a static title attribute would also land on the host and show as a tooltip. */
  readonly heading = input.required<string>();
  readonly lead = input<string>();
}

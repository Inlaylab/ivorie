import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** The one page header: title, lead and an actions row. Every top-level page opens with it. */
@Component({
  selector: 'docs-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <header>
      <h1 class="font-display text-foreground scroll-m-24 text-4xl font-semibold tracking-[-0.025em] text-balance">{{ heading() }}</h1>
      @if (lead()) {
        <p data-slot="page-header-lead" class="text-muted-foreground mt-3 max-w-[60ch] text-[1.0625rem] leading-7 text-pretty">{{ lead() }}</p>
      }
      <div data-slot="page-header-actions" class="mt-5 flex flex-wrap items-center gap-2 empty:hidden"><ng-content select="[actions]" /></div>
    </header>
  `,
})
export class PageHeader {
  /** Not `title`: a static title attribute would also land on the host and show as a tooltip. */
  readonly heading = input.required<string>();
  readonly lead = input<string>();
}

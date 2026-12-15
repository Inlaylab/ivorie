import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvInput } from '@inlaylab/ivorie/input';
import { PAGES } from '../../generated/pages';
import { GROUPS } from '../shell/site-nav';
import { PageHeader } from '../ui/page-header';
import { Thumb } from '../ui/thumb';

const COMPONENTS = PAGES.filter((p) => p.section === 'component');
const CHARTS = PAGES.filter((p) => p.section === 'charts');
/** The side nav's component groups, each page with its full entry (the nav keeps only slug and title). */
const FAMILIES = GROUPS.map((g) => ({
  id: g.label.toLowerCase().replace(/[^a-z]+/g, '-'),
  label: g.label,
  pages: g.pages.map((p) => COMPONENTS.find((c) => c.slug === p.slug)).filter((p) => !!p),
})).filter((f) => f.pages.length);

/** `/docs/components`: a filter, then the components by family, as the side nav groups them, then the chart example pages. */
@Component({
  selector: 'docs-components',
  imports: [PageHeader, NgTemplateOutlet, RouterLink, IvButton, IvInput, Thumb],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <docs-page-header heading="Components" [lead]="count + ' components, each with its own import path. Open one for examples and install steps.'">
      <a actions ivButton variant="outline" routerLink="/playground" class="max-md:h-11 max-md:px-4">See them in every theme</a>
    </docs-page-header>

    <div class="mt-12 flex flex-wrap items-center gap-x-4 gap-y-3">
      <input ivInput type="search" class="w-full max-md:h-11 sm:w-72" aria-label="Filter components" placeholder="Filter components" [value]="query()" (input)="query.set($any($event.target).value)" />
      <p data-testid="result-count" class="text-muted-foreground text-sm tabular-nums" aria-live="polite">{{ found() }} {{ found() === 1 ? 'page' : 'pages' }}</p>
      <!-- A jump list: the groups that still hold a match. -->
      <nav aria-label="Component groups" class="flex w-full flex-wrap gap-x-6">
        @for (f of families(); track f.id) {
          <a [routerLink]="[]" [fragment]="f.id" class="text-muted-foreground hover:text-(--brand) inline-flex min-h-11 min-w-11 items-center text-sm underline-offset-4 hover:underline md:min-h-8">{{ f.label }}</a>
        }
        @if (charts().length) {
          <a [routerLink]="[]" fragment="charts" class="text-muted-foreground hover:text-(--brand) inline-flex min-h-11 min-w-11 items-center text-sm underline-offset-4 hover:underline md:min-h-8">Charts</a>
        }
      </nav>
    </div>

    @if (families().length) {
      <section aria-labelledby="all-title" class="mt-8 flex flex-col gap-16" data-testid="components-section">
        <h2 id="all-title" class="sr-only">All components</h2>
        @for (f of families(); track f.id) {
          <div data-testid="family" class="flex flex-col gap-4">
            <div class="flex items-baseline gap-3">
              <h3 [id]="f.id" class="font-display scroll-mt-24 text-2xl leading-tight font-extrabold">{{ f.label }}</h3>
              <span data-testid="family-count" class="text-muted-foreground text-sm tabular-nums">{{ f.pages.length }}</span>
            </div>
            <ng-container [ngTemplateOutlet]="grid" [ngTemplateOutletContext]="{ $implicit: f.pages, eager: $first }" />
          </div>
        }
      </section>
    }
    @if (charts().length) {
      <section aria-labelledby="charts" data-testid="charts-section" class="mt-16 flex flex-col gap-4">
        <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <div class="flex items-baseline gap-3">
            <h2 id="charts" class="font-display scroll-mt-24 text-2xl leading-tight font-extrabold">Charts</h2>
            <span class="text-muted-foreground text-sm tabular-nums">{{ charts().length }}</span>
          </div>
          <a routerLink="/docs/chart" class="hover:text-(--brand) inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">How charts work</a>
        </div>
        <ng-container [ngTemplateOutlet]="grid" [ngTemplateOutletContext]="{ $implicit: charts() }" />
      </section>
    }
    @if (!found()) {
      <div data-testid="empty" class="docs-pane mt-8 flex flex-col items-start gap-4 rounded-(--docs-radius) p-8">
        <p>No component matches “{{ query() }}”.</p>
        <button ivButton type="button" variant="outline" (click)="query.set('')">Clear filter</button>
      </div>
    }

    <!-- The pictures lie on one band of the pane color: a white demo keeps its edge without an outline. -->
    <ng-template #grid let-pages let-eager="eager">
      <ul class="docs-pane grid grid-cols-2 gap-x-2 gap-y-4 rounded-(--docs-radius) p-2 pb-4 lg:grid-cols-3 xl:grid-cols-4">
        @for (p of pages; track p.slug) {
          <li>
            <a [routerLink]="['/docs', p.slug]" class="group flex flex-col gap-2 rounded-(--docs-radius)">
              <docs-thumb kind="demo" [name]="p.slug" [eager]="!!eager && $index < 8" class="rounded-(--docs-radius)" />
              <span class="text-foreground group-hover:text-(--brand) px-2 text-sm font-bold underline-offset-4 group-hover:underline">{{ p.title }}</span>
            </a>
          </li>
        }
      </ul>
    </ng-template>
  `,
})
export default class ComponentsPage {
  protected readonly count = COMPONENTS.length;
  protected readonly query = signal('');
  private readonly matches = computed(() => {
    const q = this.query().trim().toLowerCase();
    return (p: { title: string; description: string }) => `${p.title} ${p.description}`.toLowerCase().includes(q);
  });
  protected readonly families = computed(() => FAMILIES.map((f) => ({ ...f, pages: f.pages.filter(this.matches()) })).filter((f) => f.pages.length));
  protected readonly charts = computed(() => CHARTS.filter(this.matches()));
  protected readonly found = computed(() => this.families().reduce((n, f) => n + f.pages.length, this.charts().length));

  constructor() {
    inject(Meta).updateTag({ name: 'description', content: 'Every Ivorie component, with examples.' });
  }
}

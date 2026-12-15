import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Meta } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvInput } from '@inlaylab/ivorie/input';
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select';
import { map } from 'rxjs';
import { BLOCK_CATEGORIES, BLOCKS } from '../../generated/blocks';
import { PageHeader } from '../ui/page-header';
import { Thumb } from '../ui/thumb';

/** The categories by what you build. A category in neither list is part of an app. */
const ACCOUNTS = ['login', 'signup', 'onboarding'];
const WEBSITES = [
  ...['navbar', 'hero', 'logos', 'features', 'how-it-works', 'code', 'stats', 'testimonials', 'pricing', 'faq', 'newsletter', 'cta'],
  ...['blog', 'changelog', 'contact', 'team', 'integrations', 'waitlist', 'footer'],
];
const count = (category: string) => BLOCKS.filter((b) => b.category === category).length;
const kind = (label: string, has: (value: string) => boolean) => ({
  label,
  categories: BLOCK_CATEGORIES.filter((c) => has(c.value)).map((c) => ({ ...c, count: count(c.value) })),
});
const KINDS = [
  kind('Apps', (v) => !ACCOUNTS.includes(v) && !WEBSITES.includes(v)),
  kind('Accounts', (v) => ACCOUNTS.includes(v)),
  kind('Websites', (v) => WEBSITES.includes(v)),
];

/** `/blocks`: every block as a thumbnail, narrowed by category (`?category=`) and by search. */
@Component({
  selector: 'docs-blocks',
  imports: [PageHeader, RouterLink, IvButton, IvInput, IV_NATIVE_SELECT_IMPORTS, Thumb],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div class="docs-rail px-(--docs-gutter) pt-12 md:pt-16">
      <docs-page-header
        heading="Blocks"
        lead="Screens and page sections built from Ivorie components. Forms validate and buttons emit. Add one with a single command, then make it yours."
      />

      <div class="mt-12 grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <!-- The list scrolls on its own beside a long grid. -->
        <nav aria-label="Block categories" class="sticky top-[calc(var(--header-height)+1rem)] hidden max-h-[calc(100svh-var(--header-height)-2rem)] -ms-3 flex-col gap-6 self-start overflow-y-auto lg:flex">
          <a routerLink="/blocks" [class]="link" [attr.aria-current]="category() ? null : 'page'">
            <span data-testid="name">All blocks</span><span data-testid="count" class="tabular-nums">{{ total }}</span>
          </a>
          @for (k of kinds; track k.label) {
            <div role="group" [attr.aria-labelledby]="'blocks-' + k.label">
              <p [id]="'blocks-' + k.label" class="text-foreground px-3 pb-2 text-base font-bold">{{ k.label }}</p>
              @for (c of k.categories; track c.value) {
                <a routerLink="/blocks" [queryParams]="{ category: c.value }" [class]="link" [attr.aria-current]="category()?.value === c.value ? 'page' : null">
                  <span data-testid="name">{{ c.label }}</span><span data-testid="count" class="tabular-nums">{{ c.count }}</span>
                </a>
              }
            </div>
          }
        </nav>

        <div class="flex min-w-0 flex-col gap-6">
          <div class="flex flex-wrap items-center gap-3">
            <div class="w-full lg:hidden">
              <iv-native-select class="w-full">
                <select ivNativeSelect aria-label="Block category" (change)="pick($event)">
                  <option value="" [selected]="!category()">All blocks ({{ total }})</option>
                  @for (k of kinds; track k.label) {
                    <optgroup [label]="k.label">
                      @for (c of k.categories; track c.value) {
                        <option [value]="c.value" [selected]="category()?.value === c.value">{{ c.label }} ({{ c.count }})</option>
                      }
                    </optgroup>
                  }
                </select>
              </iv-native-select>
            </div>
            <input ivInput type="search" class="min-w-0 flex-1 max-md:h-11 sm:max-w-xs" aria-label="Search blocks" placeholder="Search blocks" [value]="query()" (input)="query.set($any($event.target).value)" />
            <p data-testid="result-count" class="text-muted-foreground text-sm tabular-nums" aria-live="polite">{{ blocks().length }} {{ blocks().length === 1 ? 'block' : 'blocks' }}</p>
          </div>

          @if (blocks().length) {
            <!-- The pictures lie on one band of the pane color, so a white screen keeps its edge without an outline. -->
            <ul data-testid="blocks-grid" class="docs-pane grid gap-x-2 gap-y-8 rounded-(--docs-radius) p-2 pb-6 sm:grid-cols-2 xl:grid-cols-3">
              @for (b of blocks(); track b.name) {
                <li>
                  <a [routerLink]="['/blocks', b.name]" class="group flex flex-col rounded-(--docs-radius)">
                    <docs-thumb kind="block" [name]="b.name" [eager]="$index < 6" class="rounded-(--docs-radius)" />
                    <span data-testid="block-title" class="group-hover:text-(--brand) mt-3 px-2 font-bold underline-offset-4 group-hover:underline">{{ b.title }}</span>
                    <span class="text-muted-foreground mt-1 line-clamp-2 px-2 text-sm text-pretty">{{ b.description }}</span>
                  </a>
                </li>
              }
            </ul>
          } @else {
            <div data-testid="empty" class="docs-pane flex flex-col items-start gap-4 rounded-(--docs-radius) p-8">
              <p class="text-foreground">No block matches “{{ query() }}”{{ category() ? ' in ' + category()!.label : '' }}.</p>
              <div class="flex flex-wrap gap-2">
                <button ivButton type="button" variant="outline" (click)="query.set('')">Clear search</button>
                <!-- The search stays; only the category goes. -->
                @if (category()) {
                  <a ivButton variant="outline" routerLink="/blocks" data-testid="search-all">Search all blocks</a>
                }
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export default class BlocksPage {
  protected readonly kinds = KINDS;
  protected readonly total = BLOCKS.length;
  protected readonly link =
    'text-muted-foreground hover:text-foreground hover:bg-muted aria-[current=page]:bg-(--docs-chosen) aria-[current=page]:text-(--docs-on-chosen) flex min-h-8 items-center justify-between gap-3 rounded-(--docs-radius) px-3 text-sm';
  private readonly router = inject(Router);
  private readonly param = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map((q) => q.get('category'))));
  protected readonly category = computed(() => BLOCK_CATEGORIES.find((c) => c.value === this.param()));
  protected readonly query = signal('');
  protected readonly blocks = computed(() => {
    const category = this.category()?.value;
    const q = this.query().trim().toLowerCase();
    return BLOCKS.filter(
      (b) => (!category || b.category === category) && (!q || [b.title, b.description, ...b.tags].join(' ').toLowerCase().includes(q)),
    );
  });

  protected pick(event: Event): void {
    const category = (event.target as HTMLSelectElement).value || null;
    void this.router.navigate(['/blocks'], { queryParams: { category } });
  }

  constructor() {
    inject(Meta).updateTag({ name: 'description', content: 'Ready-made app screens, sign-in pages and website sections for Angular, built from Ivorie components.' });
  }
}

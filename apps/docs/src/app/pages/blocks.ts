import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PageHeader } from '../ui/page-header';
import { toSignal } from '@angular/core/rxjs-interop';
import { Meta } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { BLOCK_CATEGORIES, BLOCKS } from '../../generated/blocks';
import { DOCS_PRESET } from '../playground/playground-look';
import { encodePreset } from '../playground/preset-code';
import { BlockShowcase } from './block-showcase';

/** Category tabs: Featured, then each block meta.category. The tab is in the URL (`?category=`); Featured has no query. */
const FEATURED = { value: 'featured', label: 'Featured', blocks: ['login-01', 'signup-01', 'sidebar-01', 'dashboard-01'] };
const CATEGORIES: { value: string; label: string; blocks?: string[] }[] = [FEATURED, ...BLOCK_CATEGORIES];

/** `/blocks`: one category at a time, each block full width with its own toolbar. */

@Component({
  selector: 'docs-blocks',
  imports: [PageHeader, RouterLink, BlockShowcase],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div class="docs-rail px-4 pt-14 pb-24 sm:px-8 sm:pt-20">
      <docs-page-header
        heading="Blocks"
        lead="Whole pages built from Ivorie components: sign in, sign up, app shells, dashboards, data views and chat. Forms validate, buttons emit, the sidebar follows your routes. Add one with a single command, then make it yours."
      />

      <nav aria-label="Block categories" class="docs-seg mt-10 flex w-fit flex-wrap self-start">
        @for (c of categories; track c.value) {
          <a
            routerLink="/blocks"
            [queryParams]="{ category: c.value === 'featured' ? null : c.value }"
            [attr.aria-current]="category().value === c.value ? 'page' : null"
            >{{ c.label }}</a
          >
        }
      </nav>

      <div class="mt-12 flex flex-col">
        @for (b of blocks(); track b.name) {
          <docs-block-showcase [entry]="b" [code]="code" [attr.aria-labelledby]="b.name + '-title'" role="region" />
        }
      </div>
    </div>
  `,
})
export default class BlocksPage {
  protected readonly categories = CATEGORIES;
  protected readonly code = encodePreset(DOCS_PRESET);
  private readonly query = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map((q) => q.get('category'))));
  protected readonly category = computed(() => CATEGORIES.find((c) => c.value === this.query()) ?? CATEGORIES[0]);
  protected readonly blocks = computed(() => {
    const c = this.category();
    return c.blocks ? c.blocks.map((name) => BLOCKS.find((b) => b.name === name)!) : BLOCKS.filter((b) => b.category === c.value);
  });

  constructor() {
    inject(Meta).updateTag({ name: 'description', content: 'Ready-made login, sign-up, sidebar, dashboard, data and AI chat pages for Ivorie.' });
  }
}

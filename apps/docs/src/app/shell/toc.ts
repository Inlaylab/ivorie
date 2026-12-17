import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { TocItem } from '../content/types';

@Component({
  selector: 'docs-toc',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (items().length) {
      <nav [attr.aria-labelledby]="titled() ? 'toc-title' : null" [attr.aria-label]="titled() ? null : 'On this page'" class="text-sm">
        @if (titled()) {
          <p id="toc-title" class="text-foreground mb-2 font-bold">On this page</p>
        }
        <ul class="flex flex-col">
          @for (item of items(); track item.id) {
            <li>
              <a
                [routerLink]="[]"
                [fragment]="item.id"
                class="text-muted-foreground hover:text-(--brand) block truncate py-1 transition-colors max-xl:py-3"
                [class.pl-4]="item.level === 3"
                [attr.title]="item.text"
                >{{ item.text }}</a
              >
            </li>
          }
        </ul>
      </nav>
    }
  `,
})
export class Toc {
  readonly items = input.required<TocItem[]>();
  /** False where a wrapper already names the list (the folded copy on small screens): one id per page. */
  readonly titled = input(true);
}

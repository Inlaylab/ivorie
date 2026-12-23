import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, resource } from '@angular/core';
import type { BlockEntry } from '../content/types';
import { CopyButton } from '../ui/copy-button';
import { TrustedHtmlPipe } from '../ui/trusted-html.pipe';

/** A block's files: a list on the left, the open file on the right. The page file opens first. */
@Component({
  selector: 'docs-block-code',
  imports: [CopyButton, TrustedHtmlPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @if (files.value(); as list) {
      <div class="docs-pane grid overflow-hidden md:grid-cols-[16rem_minmax(0,1fr)]">
        <nav aria-label="Files" class="flex flex-col gap-0.5 p-2">
          @for (f of list; track f.path) {
            <button
              type="button"
              data-testid="file"
              class="hover:text-foreground aria-[current=true]:bg-(--docs-chosen) aria-[current=true]:text-(--docs-on-chosen) text-muted-foreground min-h-9 shrink-0 truncate rounded-(--docs-radius) px-3 text-left font-mono text-sm max-md:min-h-11"
              [attr.aria-current]="f.path === file().path"
              (click)="current.set(f.path)"
            >
              {{ f.path }}
            </button>
          }
        </nav>
        @if (file(); as f) {
          <div class="relative min-w-0">
            <docs-copy-button class="absolute top-2 right-2 z-10" [text]="f.code" [label]="'Copy ' + f.path" />
            <div class="overflow-auto [&_.shiki]:rounded-none" [style.max-height]="maxHeight()" [innerHTML]="f.html | trustedHtml"></div>
          </div>
        }
      </div>
    }
  `,
})
export class BlockCode {
  readonly entry = input.required<BlockEntry>();
  readonly maxHeight = input('46rem');
  protected readonly files = resource({ params: () => this.entry(), loader: ({ params }) => params.files() });
  protected readonly current = linkedSignal(() => this.entry().name + '.ts');
  protected readonly file = computed(() => {
    const list = this.files.value() ?? [];
    return list.find((f) => f.path === this.current()) ?? list[0];
  });
}

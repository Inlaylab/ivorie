import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CopyButton } from './copy-button';

/** The one command box: a shell line with a copy button. Long lines truncate; the copy takes all of it. */
@Component({
  selector: 'docs-command',
  imports: [CopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'docs-pane flex min-w-0 items-center gap-2 rounded-(--docs-radius) py-0.5 ps-3.5 pe-0.5 font-mono text-[0.8125rem] h-[calc(var(--docs-control)+4px)]',
  },
  template: `
    <span data-slot="command-text" class="min-w-0 flex-1 truncate">
      @if (prompt()) {
        <span data-slot="command-prompt" class="text-muted-foreground select-none">$ </span>
      }
      <span data-slot="command-value">{{ command() }}</span>
    </span>
    <docs-copy-button [text]="command()" [label]="copyLabel()" />
  `,
})
export class Command {
  readonly command = input.required<string>();
  /** Shows a `$` before shell commands; off for an import line. */
  readonly prompt = input(true);
  readonly label = input<string>();
  protected readonly copyLabel = computed(() => this.label() ?? `Copy ${this.command()}`);
}

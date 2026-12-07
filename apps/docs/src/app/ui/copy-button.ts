import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideCheck, lucideCopy } from '@ng-icons/lucide';
import { IvButton } from '@inlaylab/ivorie/button';

@Component({
  selector: 'docs-copy-button',
  imports: [IvButton, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      ivButton
      type="button"
      class="max-md:relative max-md:after:absolute max-md:after:-inset-2"
      [variant]="showLabel() ? 'outline' : 'ghost'"
      [size]="showLabel() ? 'default' : 'icon-sm'"
      [attr.aria-label]="showLabel() ? null : copied() ? 'Copied' : label()"
      (click)="copy()"
    >
      @if (copied()) {
        <ng-icon [svg]="check" size="16" />
      } @else {
        <ng-icon [svg]="copyIcon" size="16" />
      }
      @if (showLabel()) {
        {{ label() }}
      }
    </button>
    <span class="sr-only" aria-live="polite">{{ copied() ? 'Copied' : '' }}</span>
  `,
})
export class CopyButton {
  protected readonly check = lucideCheck;
  protected readonly copyIcon = lucideCopy;

  /** The text, or a loader for text fetched on click (a page's Markdown). */
  readonly text = input.required<string | (() => Promise<string>)>();
  readonly label = input('Copy code');
  /** Shows the label beside the icon, as an outline button. */
  readonly showLabel = input(false);

  protected readonly copied = signal(false);
  private readonly doc = inject(DOCUMENT);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected async copy(): Promise<void> {
    const text = this.text();
    const win = this.doc.defaultView;
    try {
      if (typeof text === 'string') await win?.navigator.clipboard.writeText(text);
      // The loader's promise goes into the ClipboardItem: the write starts inside the click, so Safari allows it.
      else await win?.navigator.clipboard.write([new ClipboardItem({ 'text/plain': text().then((t) => new Blob([t], { type: 'text/plain' })) })]);
    } catch {
      return; // Clipboard blocked (no permission or insecure context), or the text failed to load.
    }
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), 2000);
  }
}

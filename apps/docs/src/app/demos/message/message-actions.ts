import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideCheck, lucideCopy, lucideRefreshCw, lucideThumbsDown, lucideThumbsUp } from '@ng-icons/lucide';
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_MESSAGE_IMPORTS } from '@inlaylab/ivorie/message';
import { IvResponse } from '@inlaylab/ivorie/response';

@Component({
  selector: 'demo-message-actions',
  imports: [IV_MESSAGE_IMPORTS, IV_BUBBLE_IMPORTS, IvResponse, IvButton, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-message-group class="w-full max-w-lg">
      <iv-message align="end">
        <iv-message-content>
          <iv-bubble align="end"><iv-bubble-content>Why does the build fail only on Windows?</iv-bubble-content></iv-bubble>
        </iv-message-content>
      </iv-message>
      <iv-message>
        <iv-message-content class="w-full">
          <iv-response [content]="reply" />
          <iv-message-footer class="-ms-1.5 flex gap-0.5">
            <button ivButton variant="ghost" size="icon-xs" [attr.aria-label]="copied() ? 'Copied' : 'Copy'" (click)="copy()">
              <ng-icon [svg]="copied() ? checkIcon : copyIcon" />
            </button>
            <button ivButton variant="ghost" size="icon-xs" aria-label="Retry"><ng-icon [svg]="retryIcon" /></button>
            <button ivButton variant="ghost" size="icon-xs" aria-label="Good reply" [attr.aria-pressed]="vote() === 'up'" class="aria-pressed:text-foreground" (click)="toggle('up')">
              <ng-icon [svg]="upIcon" />
            </button>
            <button ivButton variant="ghost" size="icon-xs" aria-label="Bad reply" [attr.aria-pressed]="vote() === 'down'" class="aria-pressed:text-foreground" (click)="toggle('down')">
              <ng-icon [svg]="downIcon" />
            </button>
          </iv-message-footer>
        </iv-message-content>
      </iv-message>
    </iv-message-group>
  `,
})
export default class MessageActionsDemo {
  protected readonly copyIcon = lucideCopy;
  protected readonly checkIcon = lucideCheck;
  protected readonly retryIcon = lucideRefreshCw;
  protected readonly upIcon = lucideThumbsUp;
  protected readonly downIcon = lucideThumbsDown;
  protected readonly reply =
    'The test joins paths with a forward slash, and Windows returns a backslash.\n\nUse path.join in paths.ts, then run the tests again.';
  protected readonly copied = signal(false);
  protected readonly vote = signal<'up' | 'down' | null>(null);
  private readonly clipboard = inject(DOCUMENT).defaultView?.navigator.clipboard;

  protected async copy(): Promise<void> {
    await this.clipboard?.writeText(this.reply);
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }

  protected toggle(vote: 'up' | 'down'): void {
    this.vote.update((v) => (v === vote ? null : vote));
  }
}

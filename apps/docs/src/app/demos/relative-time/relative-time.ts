import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvRelativeTime } from '@inlaylab/ivorie/relative-time';

const MINUTE = 60_000;

@Component({
  selector: 'demo-relative-time',
  imports: [IvRelativeTime],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="flex w-full max-w-sm flex-col divide-y text-sm">
      @for (chat of chats; track chat.title) {
        <li class="flex items-baseline justify-between gap-4 py-2.5">
          <span class="truncate">{{ chat.title }}</span>
          <iv-relative-time [date]="chat.at" class="text-muted-foreground shrink-0 text-xs" />
        </li>
      }
    </ul>
  `,
})
export default class RelativeTimeDemo {
  private readonly now = Date.now();
  protected readonly chats = [
    { title: 'Release notes for 2.4', at: this.now - 3 * MINUTE },
    { title: 'Why the Windows build fails', at: this.now - 2 * 60 * MINUTE },
    { title: 'Invoice export columns', at: this.now - 26 * 60 * MINUTE },
    { title: 'Q3 sign-ups', at: this.now - 20 * 24 * 60 * MINUTE },
  ];
}

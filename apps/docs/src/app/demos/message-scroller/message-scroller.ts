import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble';
import { IV_MESSAGE_IMPORTS } from '@inlaylab/ivorie/message';
import { IV_MESSAGE_SCROLLER_IMPORTS } from '@inlaylab/ivorie/message-scroller';

interface Row {
  id: string;
  user: boolean;
  text: string;
}

const REPLIES = [
  'The scroller keeps your new question at the top while the answer fills in below it.',
  'Scroll up and it stops following. The button at the bottom brings you back.',
  'Older messages can load above without moving what you are reading.',
];

@Component({
  selector: 'demo-message-scroller',
  imports: [IV_MESSAGE_SCROLLER_IMPORTS, IV_MESSAGE_IMPORTS, IV_BUBBLE_IMPORTS, IvButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-md flex-col gap-3">
      <iv-message-scroller autoScroll class="h-72 rounded-lg border">
        <iv-message-scroller-viewport>
          <iv-message-scroller-content class="gap-3 p-4">
            @for (row of rows(); track row.id) {
              <iv-message-scroller-item [messageId]="row.id" [scrollAnchor]="row.user">
                @if (row.user) {
                  <iv-message align="end">
                    <iv-message-content>
                      <iv-bubble align="end"><iv-bubble-content>{{ row.text }}</iv-bubble-content></iv-bubble>
                    </iv-message-content>
                  </iv-message>
                } @else {
                  <!-- Replies read as text, without a bubble, like most AI chats. -->
                  <iv-message>
                    <iv-message-content><p class="text-sm leading-relaxed">{{ row.text }}</p></iv-message-content>
                  </iv-message>
                }
              </iv-message-scroller-item>
            }
          </iv-message-scroller-content>
        </iv-message-scroller-viewport>
        <button ivMessageScrollerButton></button>
      </iv-message-scroller>
      <button ivButton variant="outline" (click)="send()">Ask another question</button>
    </div>
  `,
})
export default class MessageScrollerDemo {
  protected readonly rows = signal<Row[]>(
    Array.from({ length: 6 }, (_, i) => ({
      id: `m${i}`,
      user: i % 2 === 0,
      text: i % 2 === 0 ? `Question ${i / 2 + 1}?` : REPLIES[((i - 1) / 2) % REPLIES.length],
    })),
  );
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected send(): void {
    const n = this.rows().length;
    this.rows.update((rows) => [...rows, { id: `m${n}`, user: true, text: 'How does it handle long replies?' }]);
    // Stands in for a reply that arrives from a model.
    this.timer = setTimeout(
      () => this.rows.update((rows) => [...rows, { id: `m${n + 1}`, user: false, text: REPLIES[n % REPLIES.length] }]),
      600,
    );
  }
}

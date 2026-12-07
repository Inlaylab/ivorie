import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvResponse, provideIvMarkdown } from '@inlaylab/ivorie/response';
import { marked } from 'marked';

const REPLY = `Signals hold a value and tell Angular when it **changes**. Read one by calling it:

\`\`\`ts
const count = signal(0);
count.set(count() + 1);
\`\`\`

Use \`computed\` for values that *depend* on other signals, and \`effect\` only for side effects. See the [Angular guide](https://angular.dev/guide/signals).`;

@Component({
  selector: 'demo-response',
  imports: [IvResponse, IvButton],
  providers: [provideIvMarkdown((markdown) => marked.parse(markdown, { async: false }))],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-lg flex-col items-start gap-4">
      <iv-response [content]="content()" [streaming]="streaming()" />
      <button ivButton variant="outline" size="sm" [disabled]="streaming()" (click)="stream()">Stream again</button>
    </div>
  `,
})
export default class ResponseDemo {
  protected readonly content = signal(REPLY);
  protected readonly streaming = signal(false);
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  // Plays the reply back a few characters at a time, as a model would send it.
  protected stream(): void {
    let at = 0;
    this.content.set('');
    this.streaming.set(true);
    this.timer = setInterval(() => {
      at += 4;
      this.content.set(REPLY.slice(0, at));
      if (at >= REPLY.length) {
        clearInterval(this.timer);
        this.streaming.set(false);
      }
    }, 30);
  }
}

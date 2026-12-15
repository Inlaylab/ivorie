import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideDownload, lucideWrapText } from '@ng-icons/lucide';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_CODE_BLOCK_IMPORTS } from '@inlaylab/ivorie/code-block';

@Component({
  selector: 'demo-code-block-actions',
  imports: [IV_CODE_BLOCK_IMPORTS, IvButton, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-code-block class="w-full max-w-lg">
      <iv-code-block-header>
        <iv-code-block-title>src/app/chat/chat.service.ts</iv-code-block-title>
        <iv-code-block-actions>
          <button ivButton variant="ghost" size="icon-xs" aria-label="Wrap lines" [attr.aria-pressed]="wrap()" class="aria-pressed:text-foreground" (click)="wrap.set(!wrap())">
            <ng-icon [svg]="wrapIcon" />
          </button>
          <button ivButton variant="ghost" size="icon-xs" aria-label="Download" (click)="download()"><ng-icon [svg]="downloadIcon" /></button>
          <button ivCodeBlockCopyButton [value]="code"></button>
        </iv-code-block-actions>
      </iv-code-block-header>
      <pre ivCodeBlockContent [code]="code" language="ts" lineNumbers [wrap]="wrap()"></pre>
    </iv-code-block>
  `,
})
export default class CodeBlockActionsDemo {
  protected readonly wrapIcon = lucideWrapText;
  protected readonly downloadIcon = lucideDownload;
  protected readonly wrap = signal(false);
  private readonly document = inject(DOCUMENT);
  protected readonly code = `import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly http = inject(HttpClient);

  send(messages: ChatMessage[]) {
    return this.http.post('/api/chat', { messages }, { observe: 'events', reportProgress: true, responseType: 'text' });
  }
}`;

  protected download(): void {
    const link = this.document.createElement('a');
    link.href = URL.createObjectURL(new Blob([this.code], { type: 'text/plain' }));
    link.download = 'chat.service.ts';
    link.click();
    URL.revokeObjectURL(link.href);
  }
}

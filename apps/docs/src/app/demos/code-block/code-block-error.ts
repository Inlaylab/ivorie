import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_CODE_BLOCK_IMPORTS } from '@inlaylab/ivorie/code-block';

@Component({
  selector: 'demo-code-block-error',
  imports: [IV_CODE_BLOCK_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-code-block variant="destructive" class="w-full max-w-lg">
      <iv-code-block-header>
        <iv-code-block-title>Error</iv-code-block-title>
        <iv-code-block-actions><button ivCodeBlockCopyButton [value]="error"></button></iv-code-block-actions>
      </iv-code-block-header>
      <pre ivCodeBlockContent [code]="error" wrap></pre>
    </iv-code-block>
  `,
})
export default class CodeBlockErrorDemo {
  protected readonly error = `TypeError: Cannot read properties of undefined (reading 'map')
    at MessageList.ngOnInit (src/app/chat/message-list.ts:18:22)
    at callHookInternal (core.mjs:5312:14)`;
}

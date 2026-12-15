import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideSquareTerminal } from '@ng-icons/lucide';
import { IV_CODE_BLOCK_IMPORTS } from '@inlaylab/ivorie/code-block';

@Component({
  selector: 'demo-code-block-terminal',
  imports: [IV_CODE_BLOCK_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-code-block class="w-full max-w-lg">
      <iv-code-block-header>
        <iv-code-block-title><ng-icon [svg]="terminal" size="16" />Terminal</iv-code-block-title>
        <iv-code-block-actions><button ivCodeBlockCopyButton [value]="output"></button></iv-code-block-actions>
      </iv-code-block-header>
      <pre ivCodeBlockContent [code]="output"></pre>
    </iv-code-block>
  `,
})
export default class CodeBlockTerminalDemo {
  protected readonly terminal = lucideSquareTerminal;
  protected readonly output = `$ npx ivorie add prompt-input response
✓ Added prompt-input  src/app/ui/prompt-input
✓ Added response      src/app/ui/response
✓ Updated styles.css
Done in 1.4s`;
}

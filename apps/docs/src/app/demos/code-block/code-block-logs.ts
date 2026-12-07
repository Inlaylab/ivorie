import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_CODE_BLOCK_IMPORTS } from '@inlaylab/ivorie/code-block';

@Component({
  selector: 'demo-code-block-logs',
  imports: [IV_CODE_BLOCK_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-code-block size="sm" class="w-full max-w-lg">
      <iv-code-block-header>
        <iv-code-block-title>Build logs</iv-code-block-title>
        <iv-code-block-actions><button ivCodeBlockCopyButton [value]="logs"></button></iv-code-block-actions>
      </iv-code-block-header>
      <pre ivCodeBlockContent [code]="logs" class="max-h-48"></pre>
    </iv-code-block>
  `,
})
export default class CodeBlockLogsDemo {
  protected readonly logs = Array.from({ length: 24 }, (_, i) => {
    const s = String(i * 3).padStart(2, '0');
    return `12:04:${s}  ${i % 6 === 5 ? 'warn ' : 'info '} ${['Resolving packages', 'Compiling ui', 'Prerendering /docs', 'Writing dist/docs', 'Checking budgets', 'Bundle initial is 912 kB'][i % 6]}`;
  }).join('\n');
}

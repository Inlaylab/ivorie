import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvCopyButton } from '@inlaylab/ivorie/copy-button';

@Component({
  selector: 'demo-copy-button',
  imports: [IvCopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bg-card flex w-full max-w-sm items-center gap-2 rounded-lg border py-1 pr-1 pl-3">
      <code class="min-w-0 flex-1 truncate font-mono text-sm">npx ivorie init</code>
      <button ivCopyButton value="npx ivorie init" label="Copy command"></button>
    </div>
  `,
})
export default class CopyButtonDemo {}

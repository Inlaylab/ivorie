import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_CODE_BLOCK_IMPORTS } from '@inlaylab/ivorie/code-block';

@Component({
  selector: 'demo-code-block-diff',
  imports: [IV_CODE_BLOCK_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-code-block class="w-full max-w-lg">
      <iv-code-block-header><iv-code-block-title>src/app/greeting.ts</iv-code-block-title></iv-code-block-header>
      <pre ivCodeBlockContent lineNumbers>@for (line of diff; track $index) {<iv-code-block-line [variant]="line.variant">{{ line.text }}</iv-code-block-line>}</pre>
    </iv-code-block>
  `,
})
export default class CodeBlockDiffDemo {
  protected readonly diff = [
    { variant: 'default', text: '@Component({' },
    { variant: 'default', text: "  selector: 'app-greeting'," },
    { variant: 'removed', text: "- template: '<p>Hello, {{ name() }}</p>'," },
    { variant: 'added', text: '+ template: `<p class="text-muted-foreground">' },
    { variant: 'added', text: '+   Hello, {{ name() }}!' },
    { variant: 'added', text: '+ </p>`,' },
    { variant: 'default', text: '})' },
  ] as const;
}

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_CODE_BLOCK_IMPORTS } from '@inlaylab/ivorie/code-block';

@Component({
  selector: 'demo-code-block',
  imports: [IV_CODE_BLOCK_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-code-block class="w-full max-w-lg">
      <iv-code-block-header>
        <iv-code-block-title>app.config.ts</iv-code-block-title>
        <iv-code-block-actions><button ivCodeBlockCopyButton [value]="code"></button></iv-code-block-actions>
      </iv-code-block-header>
      <pre ivCodeBlockContent [code]="code" language="ts" lineNumbers></pre>
    </iv-code-block>
  `,
})
export default class CodeBlockDemo {
  protected readonly code = `import { ApplicationConfig } from '@angular/core';
import { provideIvorie } from '@inlaylab/ivorie/core';

export const appConfig: ApplicationConfig = {
  providers: [provideIvorie()],
};
`;
}

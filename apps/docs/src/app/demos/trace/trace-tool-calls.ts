import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideFileCode, lucideSquareTerminal } from '@ng-icons/lucide';
import { IV_CODE_BLOCK_IMPORTS } from '@inlaylab/ivorie/code-block';
import { IV_TRACE_IMPORTS } from '@inlaylab/ivorie/trace';

@Component({
  selector: 'demo-trace-tool-calls',
  imports: [IV_TRACE_IMPORTS, IV_CODE_BLOCK_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-trace class="w-full max-w-lg">
      <iv-trace-collapsible>
        <button ivTraceCollapsibleTrigger>
          <iv-trace-line>
            <iv-trace-icon><ng-icon [svg]="fileIcon" size="16" /></iv-trace-icon>
            <iv-trace-title>Edited paths.ts</iv-trace-title>
            <iv-trace-description>+1 −1</iv-trace-description>
          </iv-trace-line>
        </button>
        <iv-trace-collapsible-content>
          <iv-code-block size="sm">
            <pre ivCodeBlockContent>@for (line of diff; track $index) {<iv-code-block-line [variant]="line.variant">{{ line.text }}</iv-code-block-line>}</pre>
          </iv-code-block>
        </iv-trace-collapsible-content>
      </iv-trace-collapsible>
      <iv-trace-collapsible [open]="true">
        <button ivTraceCollapsibleTrigger>
          <iv-trace-line>
            <iv-trace-icon><ng-icon [svg]="terminalIcon" size="16" /></iv-trace-icon>
            <iv-trace-title>Ran npm test</iv-trace-title>
            <iv-trace-description>42 passed</iv-trace-description>
          </iv-trace-line>
        </button>
        <iv-trace-collapsible-content>
          <iv-code-block size="sm">
            <pre ivCodeBlockContent [code]="output"></pre>
          </iv-code-block>
        </iv-trace-collapsible-content>
      </iv-trace-collapsible>
    </iv-trace>
  `,
})
export default class TraceToolCallsDemo {
  protected readonly fileIcon = lucideFileCode;
  protected readonly terminalIcon = lucideSquareTerminal;
  protected readonly diff = [
    { variant: 'removed', text: "- return [root, file].join('/');" },
    { variant: 'added', text: '+ return join(root, file);' },
  ] as const;
  protected readonly output = `$ npm test
 ✓ paths.spec.ts (12 tests) 38ms
 ✓ build.spec.ts (30 tests) 112ms
 Tests  42 passed (42)`;
}

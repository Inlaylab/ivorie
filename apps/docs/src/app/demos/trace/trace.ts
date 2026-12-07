import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideFileText, lucidePencil, lucideSearch, lucideTerminal } from '@ng-icons/lucide';
import { IV_TRACE_IMPORTS } from '@inlaylab/ivorie/trace';

@Component({
  selector: 'demo-trace',
  imports: [IV_TRACE_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-trace class="w-full max-w-md">
      <iv-trace-collapsible>
        <button ivTraceCollapsibleTrigger>
          <iv-trace-line><iv-trace-title>Thought for 6s</iv-trace-title></iv-trace-line>
        </button>
        <iv-trace-collapsible-content>
          The test fails on Windows only. The path join probably uses the wrong separator.
        </iv-trace-collapsible-content>
      </iv-trace-collapsible>
      <iv-trace-line>
        <iv-trace-icon><ng-icon [svg]="search" size="16" /></iv-trace-icon>
        <iv-trace-title>Searched for "join("</iv-trace-title>
        <iv-trace-description>4 results</iv-trace-description>
      </iv-trace-line>
      <iv-trace-line>
        <iv-trace-icon><ng-icon [svg]="file" size="16" /></iv-trace-icon>
        <iv-trace-title>Read paths.ts</iv-trace-title>
      </iv-trace-line>
      <iv-trace-line status="error">
        <iv-trace-icon><ng-icon [svg]="terminal" size="16" /></iv-trace-icon>
        <iv-trace-title>Ran the tests</iv-trace-title>
        <iv-trace-description>2 failed</iv-trace-description>
      </iv-trace-line>
      <iv-trace-line status="running">
        <iv-trace-icon><ng-icon [svg]="pencil" size="16" /></iv-trace-icon>
        <iv-trace-title>Editing paths.ts</iv-trace-title>
      </iv-trace-line>
      <iv-trace-line status="pending">
        <iv-trace-icon><ng-icon [svg]="terminal" size="16" /></iv-trace-icon>
        <iv-trace-title>Run the tests again</iv-trace-title>
      </iv-trace-line>
    </iv-trace>
  `,
})
export default class TraceDemo {
  protected readonly search = lucideSearch;
  protected readonly file = lucideFileText;
  protected readonly terminal = lucideTerminal;
  protected readonly pencil = lucidePencil;
}

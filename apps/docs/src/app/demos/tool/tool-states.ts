import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvTool } from '@inlaylab/ivorie/tool';

@Component({
  selector: 'demo-tool-states',
  imports: [IvTool],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-md flex-col gap-3">
      <iv-tool name="read_logs" status="running" [args]="{ since: '24h' }" />
      <iv-tool name="run_tests" kind="terminal" args="npm test" result="142 passed" />
      <iv-tool name="fetch_orders" status="error" [args]="{ limit: 50 }" result="Timed out after 30 s." />
      <iv-tool name="drop_table" status="denied" [args]="{ table: 'orders_old' }" />
    </div>
  `,
})
export default class ToolStatesDemo {}

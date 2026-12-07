import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvTool } from '@inlaylab/ivorie/tool';

@Component({
  selector: 'demo-tool',
  imports: [IvTool],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-md flex-col gap-3">
      <iv-tool name="search_docs" kind="search" [args]="{ query: 'rate limits' }" [result]="results" />
      <iv-tool name="run_command" kind="terminal" [status]="status()" args="npm run migrate" (approve)="status.set('running')" (deny)="status.set('denied')" />
    </div>
  `,
})
export default class ToolDemo {
  protected readonly status = signal<'approval' | 'running' | 'denied'>('approval');
  protected readonly results = [{ title: 'Rate limits', url: 'https://example.com/limits', snippet: '600 requests a minute per key.' }];
}

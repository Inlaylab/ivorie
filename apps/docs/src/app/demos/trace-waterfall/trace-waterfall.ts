import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvSpan, IvTraceWaterfall } from '@inlaylab/ivorie/trace-waterfall';

@Component({
  selector: 'demo-trace-waterfall',
  imports: [IvTraceWaterfall],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<iv-trace-waterfall class="max-w-2xl" label="Refund request" [spans]="spans" [(selected)]="selected" />`,
})
export default class TraceWaterfallDemo {
  protected readonly selected = signal<string | null>('draft');
  protected readonly spans: IvSpan[] = [
    { id: 'run', name: 'answer_ticket', start: 0, duration: 4200, kind: 'agent' },
    { id: 'classify', name: 'classify', start: 40, duration: 620, parentId: 'run', kind: 'llm', tokens: 412, cost: 0.0008 },
    { id: 'lookup', name: 'find_order', start: 700, duration: 940, parentId: 'run', kind: 'tool' },
    { id: 'orders', name: 'GET /orders/8841', start: 720, duration: 310, parentId: 'lookup', kind: 'http', status: 'error' },
    { id: 'retry', name: 'GET /orders/8841', start: 1180, duration: 440, parentId: 'lookup', kind: 'http' },
    { id: 'draft', name: 'draft_reply', start: 1700, duration: 2460, parentId: 'run', kind: 'llm', tokens: 2310, cost: 0.0214 },
  ];
}

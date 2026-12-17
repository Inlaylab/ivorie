import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvFlow, IvFlowEdge, IvFlowNode } from '@inlaylab/ivorie/flow';

@Component({
  selector: 'demo-flow',
  imports: [IvFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<iv-flow aria-label="Ticket triage run" [(nodes)]="nodes" [edges]="edges" />`,
  host: { class: 'block w-full' },
})
export default class FlowDemo {
  readonly nodes = signal<IvFlowNode[]>([
    { id: 'read', label: 'Read ticket', description: 'Export fails for large reports', status: 'done' },
    { id: 'docs', label: 'Search help articles', description: '3 articles match', status: 'done' },
    { id: 'logs', label: 'Check export logs', description: 'Timed out after 30 seconds', status: 'error' },
    { id: 'draft', label: 'Draft reply', status: 'running' },
    { id: 'review', label: 'Agent review', description: 'A person approves the reply', status: 'idle' },
  ]);
  readonly edges: IvFlowEdge[] = [
    { from: 'read', to: 'docs' },
    { from: 'read', to: 'logs' },
    { from: 'docs', to: 'draft' },
    { from: 'logs', to: 'draft' },
    { from: 'draft', to: 'review' },
  ];
}

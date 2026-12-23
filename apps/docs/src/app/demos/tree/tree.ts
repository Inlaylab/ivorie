import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IconNode } from '@inlaylab/ivorie/icon';
import { IvTree, IvTreeNode } from '@inlaylab/ivorie/tree';

const FOLDER: IconNode = [
  ['path', { d: 'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z' }],
];
const FILE: IconNode = [
  ['path', { d: 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l6 6v12a2 2 0 0 1-2 2z' }],
  ['path', { d: 'M14 2v5a1 1 0 0 0 1 1h5' }],
];

const file = (value: string, label: string): IvTreeNode => ({ value, label, icon: FILE });

@Component({
  selector: 'demo-tree',
  imports: [IvTree],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-tree
      class="w-full max-w-xs"
      aria-label="Project files"
      [nodes]="nodes()"
      [(value)]="selected"
      [(expanded)]="expanded"
      (loadChildren)="load($event)"
    />
  `,
})
export default class TreeDemo {
  protected readonly selected = signal(['invoice']);
  protected readonly expanded = signal(['billing']);
  protected readonly nodes = signal<IvTreeNode[]>([
    { value: 'billing', label: 'billing', icon: FOLDER, children: [file('invoice', 'invoice.ts'), file('tax', 'tax.ts')] },
    { value: 'exports', label: 'exports', icon: FOLDER, hasChildren: true },
    file('readme', 'README.md'),
    { ...file('env', '.env'), disabled: true },
  ]);

  /** Stands in for a request to the server. */
  protected load(node: IvTreeNode): void {
    setTimeout(() => {
      const children = [file('q3', 'q3-invoices.csv'), file('q4', 'q4-invoices.csv')];
      this.nodes.update((all) => all.map((n) => (n.value === node.value ? { ...n, children } : n)));
    }, 800);
  }
}

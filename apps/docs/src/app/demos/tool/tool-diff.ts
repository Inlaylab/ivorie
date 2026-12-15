import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvTool, IvToolStatus } from '@inlaylab/ivorie/tool';

@Component({
  selector: 'demo-tool-diff',
  imports: [IvTool],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-tool
      class="max-w-md"
      name="edit_file"
      kind="diff"
      [status]="status()"
      args="src/orders/query.ts"
      [result]="patch"
      (approve)="status.set('done')"
      (deny)="status.set('denied')"
    />
  `,
})
export default class ToolDiffDemo {
  protected readonly status = signal<IvToolStatus>('approval');
  protected readonly patch = [
    '@@ -12,3 +12,3 @@',
    ' const orders = db.orders',
    "-  .where('email', email)",
    "+  .where('customer_id', customer.id)",
    '   .limit(50);',
  ].join('\n');
}

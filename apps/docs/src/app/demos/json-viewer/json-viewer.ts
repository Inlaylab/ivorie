import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvJsonViewer } from '@inlaylab/ivorie/json-viewer';

@Component({
  selector: 'demo-json-viewer',
  imports: [IvJsonViewer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<iv-json-viewer class="w-full max-w-md" label="Order response" [value]="order" [expandDepth]="2" />`,
})
export default class JsonViewerDemo {
  protected readonly order = {
    id: 'ord_8841',
    paid: true,
    total: 48.5,
    coupon: null,
    customer: { name: 'Mara Lind', email: 'mara@example.com' },
    items: [
      { sku: 'MUG-02', quantity: 2, price: 14 },
      { sku: 'TEA-11', quantity: 1, price: 20.5 },
    ],
    note: 'Please leave the parcel with the neighbor at number 14 if nobody answers. The bell is broken, so knock twice.',
  };
}

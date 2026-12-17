import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvConnector } from '@inlaylab/ivorie/connector';

@Component({
  selector: 'demo-connector',
  imports: [IvConnector],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative flex w-full max-w-sm items-center justify-between gap-8 py-8">
      <div #source class="bg-card rounded-lg border px-3 py-2 text-sm">Webhook</div>
      <div #queue class="bg-card mb-16 rounded-lg border px-3 py-2 text-sm">Queue</div>
      <div #worker class="bg-card rounded-lg border px-3 py-2 text-sm">Worker</div>
      <iv-connector [from]="source" [to]="queue" />
      <iv-connector [from]="queue" [to]="worker" active />
    </div>
  `,
})
export default class ConnectorDemo {}

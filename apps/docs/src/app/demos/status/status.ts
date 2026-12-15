import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvStatus } from '@inlaylab/ivorie/status';

@Component({
  selector: 'demo-status',
  imports: [IvStatus],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="grid gap-2">
      <li><iv-status status="ok" statusLabel="Operational">API</iv-status></li>
      <li><iv-status status="warn" statusLabel="Degraded">Search</iv-status></li>
      <li><iv-status status="error" statusLabel="Down">Webhooks</iv-status></li>
      <li><iv-status status="busy" statusLabel="Deploying">Dashboard</iv-status></li>
      <li><iv-status status="off" statusLabel="Paused">Nightly export</iv-status></li>
    </ul>
  `,
})
export default class StatusDemo {}

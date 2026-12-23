import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IvBorderBeam } from '@inlaylab/ivorie/border-beam';

@Component({
  selector: 'demo-border-beam',
  imports: [IvButton, IV_CARD_IMPORTS, IvBorderBeam],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-card class="relative w-full max-w-72">
      <iv-border-beam [active]="running()" />
      <iv-card-header>
        <iv-card-title>Nightly import</iv-card-title>
        <iv-card-description>{{ running() ? 'Running' : 'Idle' }}</iv-card-description>
      </iv-card-header>
      <iv-card-footer>
        <button ivButton variant="outline" (click)="running.set(!running())">{{ running() ? 'Stop' : 'Run now' }}</button>
      </iv-card-footer>
    </iv-card>
  `,
})
export default class BorderBeamDemo {
  protected readonly running = signal(true);
}

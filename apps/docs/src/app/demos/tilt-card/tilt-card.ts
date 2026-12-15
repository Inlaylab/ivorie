import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IvTiltCard } from '@inlaylab/ivorie/tilt-card';

@Component({
  selector: 'demo-tilt-card',
  imports: [IV_CARD_IMPORTS, IvTiltCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-card ivTiltCard class="w-full max-w-64">
      <iv-card-header>
        <iv-card-title>Pro plan</iv-card-title>
        <iv-card-description>Move the pointer over the card.</iv-card-description>
      </iv-card-header>
    </iv-card>
  `,
})
export default class TiltCardDemo {}

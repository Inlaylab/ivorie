import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IvSpotlight } from '@inlaylab/ivorie/spotlight';

@Component({
  selector: 'demo-spotlight',
  imports: [IV_CARD_IMPORTS, IvSpotlight],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid w-full max-w-md grid-cols-2 gap-3">
      @for (name of ['Deploys', 'Logs']; track name) {
        <iv-card ivSpotlight>
          <iv-card-header>
            <iv-card-title>{{ name }}</iv-card-title>
            <iv-card-description>Last 7 days.</iv-card-description>
          </iv-card-header>
        </iv-card>
      }
    </div>
  `,
})
export default class SpotlightDemo {}

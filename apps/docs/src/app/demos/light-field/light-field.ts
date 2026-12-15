import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IvLightField } from '@inlaylab/ivorie/light-field';

@Component({
  selector: 'demo-light-field',
  imports: [IvButton, IV_CARD_IMPORTS, IvLightField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-light-field class="flex w-full justify-center rounded-2xl p-10">
      <iv-card class="w-full max-w-72">
        <iv-card-header>
          <iv-card-title>Nightly build</iv-card-title>
          <iv-card-description>Finished in 4 min 12 s.</iv-card-description>
        </iv-card-header>
        <iv-card-footer><button ivButton>View the log</button></iv-card-footer>
      </iv-card>
    </iv-light-field>
  `,
})
export default class LightFieldDemo {}

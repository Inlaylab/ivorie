import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvBackground, type IvBackgroundVariant } from '@inlaylab/ivorie/background';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select';

@Component({
  selector: 'demo-background',
  imports: [IvBackground, IV_CARD_IMPORTS, IV_NATIVE_SELECT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-background [variant]="variant()" class="flex min-h-72 w-full items-center justify-center rounded-2xl border p-8">
      <iv-card class="w-full max-w-60">
        <iv-card-header>
          <iv-card-title>Join the waitlist</iv-card-title>
          <iv-card-description>One email when your seat opens.</iv-card-description>
        </iv-card-header>
        <iv-card-content>
          <iv-native-select class="w-full">
            <select ivNativeSelect aria-label="Drawing" (change)="variant.set($any($event.target).value)">
              @for (v of variants; track v) {
                <option [value]="v" [selected]="v === variant()">{{ v }}</option>
              }
            </select>
          </iv-native-select>
        </iv-card-content>
      </iv-card>
    </iv-background>
  `,
})
export default class BackgroundDemo {
  protected readonly variants: IvBackgroundVariant[] = ['curves', 'halftone', 'dots', 'points', 'pixels', 'tiles', 'horizon', 'water'];
  protected readonly variant = signal<IvBackgroundVariant>('curves');
}

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvProgressiveBlur } from '@inlaylab/ivorie/progressive-blur';

@Component({
  selector: 'demo-progressive-blur',
  imports: [IvProgressiveBlur],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative w-full max-w-xs overflow-hidden rounded-lg border">
      <ul class="h-48 overflow-y-auto p-3 pb-16 text-sm" tabindex="0" aria-label="Deploys">
        @for (n of deploys; track n) {
          <li class="border-b py-2">Deploy {{ n }} to production</li>
        }
      </ul>
      <iv-progressive-blur />
    </div>
  `,
})
export default class ProgressiveBlurDemo {
  protected readonly deploys = [418, 417, 416, 415, 414, 413, 412, 411];
}

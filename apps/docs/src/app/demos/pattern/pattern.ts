import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvPattern } from '@inlaylab/ivorie/pattern';

@Component({
  selector: 'demo-pattern',
  imports: [IvPattern],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid w-full grid-cols-3 gap-3">
      @for (variant of variants; track variant) {
        <div class="bg-card relative isolate flex h-32 items-end rounded-lg border p-3 text-sm">
          <iv-pattern class="z-0" [variant]="variant" fade />
          <span class="relative">{{ variant }}</span>
        </div>
      }
    </div>
  `,
})
export default class PatternDemo {
  protected readonly variants = ['dots', 'grid', 'lines'] as const;
}

import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvShimmer } from '@inlaylab/ivorie/shimmer';

@Component({
  selector: 'demo-shimmer-trace',
  imports: [IvShimmer, IvButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-start gap-4 text-sm">
      <p class="text-muted-foreground" aria-live="polite" [attr.aria-busy]="busy()">
        <iv-shimmer [active]="busy()">{{ busy() ? 'Reading paths.ts' : 'Read paths.ts' }}</iv-shimmer>
      </p>
      <button ivButton variant="outline" size="sm" [disabled]="busy()" (click)="run()">Run again</button>
    </div>
  `,
})
export default class ShimmerTraceDemo {
  protected readonly busy = signal(true);
  private timer = setTimeout(() => this.busy.set(false), 2500);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected run(): void {
    this.busy.set(true);
    this.timer = setTimeout(() => this.busy.set(false), 2500);
  }
}

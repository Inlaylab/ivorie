import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvShimmer } from '@inlaylab/ivorie/shimmer';

@Component({
  selector: 'demo-shimmer',
  imports: [IvShimmer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-start gap-3 text-sm">
      <iv-shimmer>Thinking…</iv-shimmer>
      <iv-shimmer [duration]="3" class="text-muted-foreground">Searching the docs</iv-shimmer>
      <iv-shimmer class="text-lg font-medium">Writing the release notes</iv-shimmer>
    </div>
  `,
})
export default class ShimmerDemo {}

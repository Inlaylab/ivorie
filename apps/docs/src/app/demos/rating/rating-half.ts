import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvRating } from '@inlaylab/ivorie/rating';

@Component({
  selector: 'demo-rating-half',
  imports: [IvRating],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-3">
      <iv-rating aria-label="Rating" [allowHalf]="true" [(value)]="stars" />
      <span class="text-muted-foreground text-sm tabular-nums">{{ stars() }}</span>
    </div>
  `,
})
export default class RatingHalfDemo {
  readonly stars = signal(3.5);
}

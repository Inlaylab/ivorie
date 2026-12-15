import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvRating } from '@inlaylab/ivorie/rating';

@Component({
  selector: 'demo-rating',
  imports: [IvRating],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-3">
      <iv-rating aria-label="Rating" [(value)]="stars" />
      <span class="text-muted-foreground text-sm tabular-nums">{{ stars() }} of 5</span>
    </div>
  `,
})
export default class RatingDemo {
  readonly stars = signal(3);
}

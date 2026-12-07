import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvRating } from '@inlaylab/ivorie/rating';

@Component({
  selector: 'demo-rating-readonly',
  imports: [IvRating],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-2 text-sm">
      <iv-rating aria-label="Average rating" [readonly]="true" [value]="4.3" class="[&_[data-slot=rating-item]]:size-4" />
      <span class="font-medium tabular-nums">4.3</span>
      <span class="text-muted-foreground">from 128 reviews</span>
    </div>
  `,
})
export default class RatingReadonlyDemo {}

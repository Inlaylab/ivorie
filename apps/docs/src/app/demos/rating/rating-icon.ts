import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvRating } from '@inlaylab/ivorie/rating';
import { Heart } from 'lucide';

@Component({
  selector: 'demo-rating-icon',
  imports: [IvRating],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<iv-rating aria-label="How much did you like it?" [icon]="Heart" [max]="3" [(value)]="hearts" />`,
})
export default class RatingIconDemo {
  protected readonly Heart = Heart;
  readonly hearts = signal(2);
}

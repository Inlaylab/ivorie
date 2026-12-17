import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvMarquee } from '@inlaylab/ivorie/marquee';

@Component({
  selector: 'demo-marquee',
  imports: [IvMarquee],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-marquee class="text-muted-foreground w-full py-4 text-sm font-medium" aria-label="Works with">
      <ng-template>
        @for (name of names; track name) {
          <span>{{ name }}</span>
        }
      </ng-template>
    </iv-marquee>
  `,
})
export default class MarqueeDemo {
  protected readonly names = ['PostgreSQL', 'Redis', 'Kafka', 'S3', 'OpenTelemetry', 'Docker'];
}

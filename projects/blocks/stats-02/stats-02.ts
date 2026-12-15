import { ChangeDetectionStrategy, Component } from '@angular/core'
import { IvAnimatedNumber } from '@inlaylab/ivorie/animated-number'
import { figures } from './data'

export const meta = {
  title: 'Stats 02',
  description: 'Four large figures with a short note each. The numbers count up once when they come into view.',
  category: 'stats',
  tags: ['marketing', 'metrics', 'animated number'],
}

/** The figures band. Replace `figures` with your numbers. */
@Component({
  selector: 'app-stats-02',
  imports: [IvAnimatedNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-12 md:py-16' },
  template: `
    <div class="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
      <h2 class="cn-font-heading text-2xl font-semibold tracking-tight @2xl:text-3xl">Acme in numbers</h2>
      <dl class="grid grid-cols-1 gap-6 @md:grid-cols-2 @4xl:grid-cols-4">
        @for (f of figures; track f.label) {
          <div class="flex flex-col gap-1 border-l pl-4">
            <dt class="text-muted-foreground text-sm">{{ f.label }}</dt>
            <dd class="text-4xl font-semibold tracking-tight">
              <iv-animated-number [value]="f.value" [from]="0" />
              @if (f.unit) {
                <span class="text-muted-foreground text-2xl">{{ f.unit }}</span>
              }
            </dd>
            <dd class="text-muted-foreground text-sm">{{ f.note }}</dd>
          </div>
        }
      </dl>
    </div>
  `,
})
export class Stats02 {
  protected readonly figures = figures
}

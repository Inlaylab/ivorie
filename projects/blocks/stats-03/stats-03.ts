import { ChangeDetectionStrategy, Component } from '@angular/core'
import { IvBarList } from '@inlaylab/ivorie/bar-list'
import { IV_TABS_IMPORTS } from '@inlaylab/ivorie/tabs'
import { periods } from './data'

export const meta = {
  title: 'Stats 03',
  description: 'One headline total with its split by region, and tabs to change the period.',
  category: 'stats',
  tags: ['marketing', 'metrics', 'bar list'],
}

/** Requests by region. Replace `periods` with your numbers. */
@Component({
  selector: 'app-stats-03',
  imports: [IvBarList, IV_TABS_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-12 md:py-16' },
  template: `
    <div class="mx-auto max-w-6xl px-4 md:px-6">
      <iv-tabs [defaultValue]="periods[0].id" class="grid grid-cols-1 gap-8 @3xl:grid-cols-[1fr_1.4fr] @3xl:gap-12">
        <header class="flex flex-col items-start gap-3">
          <h2 class="cn-font-heading text-2xl font-semibold tracking-tight @2xl:text-3xl">Where your requests run</h2>
          <p class="text-muted-foreground max-w-prose">API requests served by Acme, by region. Each request goes to the nearest region you deploy to.</p>
          <iv-tabs-list aria-label="Period" class="h-auto!">
            @for (p of periods; track p.id) {
              <iv-tabs-trigger [value]="p.id" class="h-auto min-h-11 px-4">{{ p.label }}</iv-tabs-trigger>
            }
          </iv-tabs-list>
        </header>
        @for (p of periods; track p.id) {
          <iv-tabs-content [value]="p.id" class="flex min-w-0 flex-col gap-4">
            <p data-testid="total">
              <span class="text-4xl font-semibold tracking-tight tabular-nums">{{ total(p.regions) }} million</span>
              <span class="text-muted-foreground block text-sm">requests in the last {{ p.label }}</span>
            </p>
            <iv-bar-list [data]="p.regions" [format]="millions" />
          </iv-tabs-content>
        }
      </iv-tabs>
    </div>
  `,
})
export class Stats03 {
  protected readonly periods = periods
  protected readonly millions = (v: number) => `${v} M`

  protected total(regions: { value: number }[]): string {
    return regions.reduce((sum, r) => sum + r.value, 0).toLocaleString('en-US')
  }
}

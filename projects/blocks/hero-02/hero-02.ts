import { ChangeDetectionStrategy, Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvDeviceFrame } from '@inlaylab/ivorie/device-frame'
import { IvSparkline } from '@inlaylab/ivorie/sparkline'
import { IV_TABS_IMPORTS } from '@inlaylab/ivorie/tabs'
import { days, metrics, type Metric } from './data'

export const meta = {
  title: 'Hero 02',
  description: 'A centered hero over a browser frame with the product in it: tabs switch between requests, errors and latency.',
  category: 'hero',
  tags: ['marketing', 'landing', 'device-frame', 'chart'],
}

const number = new Intl.NumberFormat('en-US')
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 0 })

/** The centered hero. The frame holds real parts, not a screenshot. */
@Component({
  selector: 'app-hero-02',
  imports: [IvButton, IvDeviceFrame, IvSparkline, IV_TABS_IMPORTS, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <section class="mx-auto flex w-full max-w-6xl flex-col items-center gap-10 px-4 py-16 md:px-6 @4xl:py-24">
      <div class="flex max-w-2xl flex-col items-center gap-6 text-center">
        <h1 class="cn-font-heading text-4xl font-semibold tracking-tight text-balance @3xl:text-5xl">See every request your API serves</h1>
        <p class="text-muted-foreground text-lg text-balance">Traffic, errors and latency for each route and each key, from the moment a deploy goes live.</p>
        <div class="flex flex-wrap justify-center gap-3">
          <a ivButton class="h-11 px-5" routerLink="." fragment="start">Start deploying</a>
          <a ivButton variant="outline" class="h-11 px-5" routerLink="." fragment="pricing">See pricing</a>
        </div>
      </div>

      <iv-device-frame class="w-full max-w-4xl" url="app.acme.dev/api-gateway">
        <div class="bg-background p-4 @2xl:p-6">
          <iv-tabs defaultValue="requests" class="gap-6">
            <iv-tabs-list class="h-11" aria-label="Metric">
              @for (m of metrics; track m.id) {
                <iv-tabs-trigger [value]="m.id" class="px-3">{{ m.label }}</iv-tabs-trigger>
              }
            </iv-tabs-list>
            @for (m of metrics; track m.id) {
              <iv-tabs-content [value]="m.id" class="flex flex-col gap-4">
                <p>
                  <span class="block text-3xl font-semibold tabular-nums" data-testid="total">{{ total(m) }}</span>
                  <span class="text-muted-foreground text-sm">{{ m.caption }}</span>
                </p>
                <svg ivSparkline type="area" class="text-primary h-32 w-full @2xl:h-44" [data]="m.values" [label]="m.label + ' by day'"></svg>
                <dl class="grid grid-cols-7 text-center text-xs tabular-nums">
                  @for (v of m.values; track $index) {
                    <div class="flex flex-col">
                      <dt class="text-muted-foreground">{{ days[$index] }}</dt>
                      <dd>{{ short(v) }}</dd>
                    </div>
                  }
                </dl>
              </iv-tabs-content>
            }
          </iv-tabs>
        </div>
      </iv-device-frame>
    </section>
  `,
})
export class Hero02 {
  protected readonly metrics = metrics
  protected readonly days = days

  protected total(m: Metric): string {
    return number.format(m.total === 'max' ? Math.max(...m.values) : m.values.reduce((a, b) => a + b, 0)) + m.unit
  }

  protected short(v: number): string {
    return compact.format(v)
  }
}

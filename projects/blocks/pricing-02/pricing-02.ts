import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IV_TABLE_IMPORTS } from '@inlaylab/ivorie/table'
import { groups, plans } from './data'

export const meta = {
  title: 'Pricing 02',
  description: 'A feature comparison table for three plans. In a narrow slot it shows one plan at a time.',
  category: 'pricing',
  tags: ['marketing', 'plans', 'table'],
}

/** The comparison table. Replace `plans` and `groups` with your own and start checkout in `choose`. */
@Component({
  selector: 'app-pricing-02',
  imports: [IvButton, IvIcon, IV_TABLE_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-12 md:py-16' },
  template: `
    <div class="mx-auto flex max-w-6xl flex-col gap-6 px-4 md:px-6">
      <header class="flex flex-col gap-2">
        <h2 class="cn-font-heading text-2xl font-semibold tracking-tight @2xl:text-3xl">Compare plans</h2>
        <p class="text-muted-foreground max-w-prose">Prices are per seat a month, paid monthly.</p>
      </header>
      <div role="group" aria-label="Plan shown" class="grid grid-cols-3 gap-2 @2xl:hidden">
        @for (p of plans; track p.name; let i = $index) {
          <button ivButton class="min-h-11" [variant]="shown() === i ? 'default' : 'outline'" [attr.aria-pressed]="shown() === i" (click)="shown.set(i)">{{ p.name }}</button>
        }
      </div>
      <iv-table layout="fixed">
        <thead ivTableHeader>
          <tr ivTableRow>
            <th ivTableHead scope="col" class="w-1/2 @2xl:w-2/5"><span class="sr-only">Feature</span></th>
            @for (p of plans; track p.name; let i = $index) {
              <th ivTableHead scope="col" data-plan [class]="'h-auto py-3 align-top whitespace-normal ' + column(i)">
                <span class="block text-base font-semibold">{{ p.name }}</span>
                <span class="text-muted-foreground block font-normal">{{ p.price }}</span>
              </th>
            }
          </tr>
        </thead>
        @for (g of groups; track g.name) {
          <tbody ivTableBody>
            <tr ivTableRow>
              <th ivTableHead scope="rowgroup" class="pt-6 font-semibold">{{ g.name }}</th>
              @for (p of plans; track p.name; let i = $index) {
                <td ivTableCell [class]="column(i)"></td>
              }
            </tr>
            @for (f of g.features; track f.name) {
              <tr ivTableRow>
                <th ivTableHead scope="row" class="h-auto py-3 font-normal whitespace-normal">{{ f.name }}</th>
                @for (v of f.values; track $index; let i = $index) {
                  <td ivTableCell [class]="'whitespace-normal tabular-nums ' + column(i)">
                    @if (v === true) {
                      <svg ivIcon="check" aria-hidden="true" class="size-4"></svg>
                      <span class="sr-only">Included</span>
                    } @else if (v === false) {
                      <svg ivIcon="minus" aria-hidden="true" class="text-muted-foreground size-4"></svg>
                      <span class="sr-only">Not included</span>
                    } @else {
                      {{ v }}
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        }
        <tfoot ivTableFooter class="bg-transparent">
          <tr ivTableRow>
            <td ivTableCell></td>
            @for (p of plans; track p.name; let i = $index) {
              <td ivTableCell [class]="'py-3 ' + column(i)">
                <button ivButton class="min-h-11 w-full" [variant]="p.name === 'Pro' ? 'default' : 'outline'" [attr.aria-label]="'Choose ' + p.name" (click)="choose(p.name)">Choose</button>
              </td>
            }
          </tr>
        </tfoot>
      </iv-table>
      <p class="text-sm empty:hidden" aria-live="polite" data-testid="chosen">
        @if (chosen(); as name) {
          {{ name }} selected. You pay nothing until you confirm.
        }
      </p>
    </div>
  `,
})
export class Pricing02 {
  protected readonly plans = plans
  protected readonly groups = groups
  /** The plan column a narrow slot shows. Starts on the middle plan. */
  protected readonly shown = signal(1)
  protected readonly chosen = signal<string | null>(null)

  protected column(i: number): string {
    return i === this.shown() ? '' : 'hidden @2xl:table-cell'
  }

  protected choose(name: string): void {
    // Start your checkout here.
    this.chosen.set(name)
  }
}

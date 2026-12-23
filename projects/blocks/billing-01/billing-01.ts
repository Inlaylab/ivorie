import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IvMeter } from '@inlaylab/ivorie/meter'
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select'
import { IvNumberField } from '@inlaylab/ivorie/number-field'
import { IvSlider } from '@inlaylab/ivorie/slider'
import { IvSwitch } from '@inlaylab/ivorie/switch'
import { IV_TABLE_IMPORTS } from '@inlaylab/ivorie/table'
import { Invoice, account, alerts, invoices, topUps } from './data'

export const meta = {
  title: 'Billing 01',
  description: 'Billing credits and limits: balance with top-up, a usage meter, a monthly spend limit, alert switches and invoices.',
  category: 'settings',
  tags: ['billing', 'credits', 'limits'],
}

const USD = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

/** The page. Replace the handlers with your billing calls. */
@Component({
  selector: 'app-billing-01',
  imports: [IvButton, IV_CARD_IMPORTS, IV_INPUT_IMPORTS, IvMeter, IV_NATIVE_SELECT_IMPORTS, IvNumberField, IvSlider, IvSwitch, IV_TABLE_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container/main block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-4xl flex-col gap-4">
      <header>
        <h1 class="text-xl font-semibold">Billing</h1>
        <p class="text-muted-foreground text-sm">Credits and limits for the Acme workspace.</p>
      </header>

      <div class="grid grid-cols-1 gap-4 @2xl/main:grid-cols-2">
        <iv-card>
          <iv-card-header>
            <iv-card-title><h2>Credit balance</h2></iv-card-title>
            <iv-card-description>API usage draws from it.</iv-card-description>
          </iv-card-header>
          <iv-card-content class="flex flex-col gap-4">
            <p class="text-3xl font-semibold tabular-nums" data-testid="balance">{{ money(balance()) }}</p>
            <div class="flex flex-wrap gap-2">
              <iv-native-select>
                <select ivNativeSelect aria-label="Amount to add" class="pointer-coarse:h-11" (change)="amount.set(+$any($event.target).value)">
                  @for (value of topUps; track value) {
                    <option [value]="value" [selected]="value === amount()">{{ money(value) }}</option>
                  }
                </select>
              </iv-native-select>
              <button ivButton type="button" class="pointer-coarse:h-11" (click)="addCredits()">Add credits</button>
            </div>
          </iv-card-content>
        </iv-card>

        <iv-card>
          <iv-card-header>
            <iv-card-title><h2>This month</h2></iv-card-title>
            <iv-card-description>{{ period }}</iv-card-description>
          </iv-card-header>
          <iv-card-content class="flex flex-col gap-3">
            <iv-meter
              label="Spend against the limit"
              [value]="spent"
              [max]="limit()"
              [low]="limit() * 0.8"
              [high]="limit() - 0.01"
              [optimum]="0"
              [valueText]="money(spent) + ' of ' + money(limit())"
            />
            <p class="text-sm" role="status" [class]="over() ? 'text-destructive' : 'text-muted-foreground'">{{ note() }}</p>
          </iv-card-content>
        </iv-card>
      </div>

      <iv-card>
        <iv-card-header>
          <iv-card-title><h2>Monthly spend limit</h2></iv-card-title>
          <iv-card-description>Up to {{ money(maxLimit) }}. Ask us for more.</iv-card-description>
        </iv-card-header>
        <iv-card-content>
          <form class="flex flex-col gap-4" (submit)="$event.preventDefault(); limit.set(draft())">
            <div class="flex flex-col gap-2">
              <label ivLabel for="billing-01-limit">Limit in USD</label>
              <iv-number-field class="max-w-48" [id]="'billing-01-limit'" min="50" [max]="maxLimit" step="50" [value]="draft()" (valueChange)="setDraft($event)" />
            </div>
            <iv-slider class="py-3" aria-label="Spend limit" min="50" [max]="maxLimit" step="50" [value]="[draft()]" (valueChange)="setDraft($event[0])" />
            <button ivButton type="submit" class="self-start pointer-coarse:h-11" [disabled]="draft() === limit()">Save limit</button>
          </form>
        </iv-card-content>
      </iv-card>

      <iv-card>
        <iv-card-header>
          <iv-card-title><h2>Alerts</h2></iv-card-title>
        </iv-card-header>
        <iv-card-content class="flex flex-col divide-y">
          @for (alert of alerts; track alert.id) {
            <div class="flex min-h-11 items-center justify-between gap-4 py-3">
              <div class="flex flex-col gap-1">
                <label ivLabel [for]="'billing-01-' + alert.id">{{ alert.label }}</label>
                <p class="text-muted-foreground text-sm">{{ alert.note }}</p>
              </div>
              <iv-switch [id]="'billing-01-' + alert.id" [checked]="!!on()[alert.id]" (checkedChange)="toggle(alert.id, $event)" />
            </div>
          }
        </iv-card-content>
      </iv-card>

      <iv-card class="min-w-0">
        <iv-card-header>
          <iv-card-title><h2>Invoices</h2></iv-card-title>
        </iv-card-header>
        <iv-card-content>
          <iv-table>
            <thead ivTableHeader>
              <tr ivTableRow>
                <th ivTableHead>Invoice</th>
                <th ivTableHead>Date</th>
                <th ivTableHead>Item</th>
                <th ivTableHead class="text-right">Amount</th>
                <th ivTableHead><span class="sr-only">Download</span></th>
              </tr>
            </thead>
            <tbody ivTableBody>
              @for (invoice of rows(); track invoice.id) {
                <tr ivTableRow>
                  <td ivTableCell class="font-medium">{{ invoice.id }}</td>
                  <td ivTableCell>{{ invoice.date }}</td>
                  <td ivTableCell>{{ invoice.item }}</td>
                  <td ivTableCell class="text-right tabular-nums">{{ money(invoice.amount) }}</td>
                  <td ivTableCell class="text-right">
                    <a ivButton variant="ghost" size="sm" class="pointer-coarse:h-11" [href]="csv(invoice)" [download]="invoice.id + '.csv'" [attr.aria-label]="'Download ' + invoice.id">
                      CSV
                    </a>
                  </td>
                </tr>
              }
            </tbody>
          </iv-table>
        </iv-card-content>
      </iv-card>
    </div>
  `,
})
export class Billing01 {
  protected readonly topUps = topUps
  protected readonly alerts = alerts
  protected readonly spent = account.spent
  protected readonly period = account.period
  protected readonly maxLimit = account.maxLimit

  protected readonly balance = signal(account.balance)
  protected readonly amount = signal(100)
  protected readonly rows = signal(invoices)
  /** The saved limit, and the one in the form. */
  protected readonly limit = signal(account.limit)
  protected readonly draft = signal(account.limit)
  protected readonly on = signal<Record<string, boolean>>(Object.fromEntries(alerts.map((a) => [a.id, a.on])))

  protected readonly over = computed(() => this.spent >= this.limit())
  protected readonly note = computed(() => {
    if (!this.over()) return `${USD.format(this.limit() - this.spent)} left before the limit.`
    return this.on()['pause'] ? 'Over the limit: API requests are paused.' : 'Over the limit: requests still run and are billed.'
  })

  protected money(value: number): string {
    return USD.format(value)
  }

  protected setDraft(value: number | null): void {
    // An emptied field keeps the last number.
    if (value !== null) this.draft.set(value)
  }

  protected toggle(id: string, on: boolean): void {
    this.on.update((all) => ({ ...all, [id]: on }))
  }

  /** Stands in for your checkout. */
  protected addCredits(): void {
    const amount = this.amount()
    this.balance.update((balance) => balance + amount)
    this.rows.update((rows) => [{ id: `INV-${Number(rows[0].id.slice(4)) + 1}`, date: new Date().toLocaleDateString('en-US', { dateStyle: 'medium' }), item: 'API credits', amount }, ...rows])
  }

  protected csv({ id, date, item, amount }: Invoice): string {
    const row = [id, date, item, amount.toFixed(2)].map((v) => `"${v.replaceAll('"', '""')}"`).join(',')
    return `data:text/csv;charset=utf-8,${encodeURIComponent(`invoice,date,item,amount_usd\n${row}\n`)}`
  }
}

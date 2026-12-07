import { ChangeDetectionStrategy, Component, TemplateRef, computed, inject, input, output, signal, viewChild } from '@angular/core'
import { IvBadge } from '@inlaylab/ivorie/badge'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_DIALOG_IMPORTS, IvDialog } from '@inlaylab/ivorie/dialog'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IvLabel } from '@inlaylab/ivorie/input'
import { IvProgress } from '@inlaylab/ivorie/progress'
import { IV_RADIO_GROUP_IMPORTS } from '@inlaylab/ivorie/radio-group'
import { IV_TABLE_IMPORTS } from '@inlaylab/ivorie/table'
import { invoices, plans } from '../data'

/** Plan, usage, payment and invoices. Your app sets `plan` and handles the outputs. */
@Component({
  selector: 'app-settings-05-panel',
  imports: [IvBadge, IvButton, IV_CARD_IMPORTS, IV_DIALOG_IMPORTS, IV_FIELD_IMPORTS, IvLabel, IvProgress, IV_RADIO_GROUP_IMPORTS, IV_TABLE_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-6' },
  template: `
    <iv-card>
      <iv-card-header>
        <iv-card-title>{{ current().name }} plan</iv-card-title>
        <iv-card-description>{{ current().price }} per month, renews on Dec 1, 2026.</iv-card-description>
      </iv-card-header>
      <iv-card-content class="flex flex-col gap-3">
        <p class="text-sm">{{ used() }} of {{ current().seats }} seats used</p>
        <iv-progress aria-label="Seats used" [value]="(used() / current().seats) * 100" />
        <button ivButton variant="outline" type="button" class="self-start" (click)="open()">Change plan</button>
      </iv-card-content>
    </iv-card>

    <iv-card>
      <iv-card-header>
        <iv-card-title>Payment method</iv-card-title>
        <iv-card-description>Card ending in 4242, expires 08/28.</iv-card-description>
      </iv-card-header>
    </iv-card>

    <iv-card>
      <iv-card-header>
        <iv-card-title>Invoices</iv-card-title>
      </iv-card-header>
      <iv-card-content>
        <iv-table>
          <thead ivTableHeader>
            <tr ivTableRow>
              <th ivTableHead>Invoice</th>
              <th ivTableHead>Date</th>
              <th ivTableHead>Amount</th>
              <th ivTableHead>Status</th>
              <th ivTableHead><span class="sr-only">Download</span></th>
            </tr>
          </thead>
          <tbody ivTableBody>
            @for (invoice of invoices; track invoice.id) {
              <tr ivTableRow>
                <td ivTableCell>{{ invoice.id }}</td>
                <td ivTableCell>{{ invoice.date }}</td>
                <td ivTableCell class="tabular-nums">{{ invoice.amount }}</td>
                <td ivTableCell><iv-badge [variant]="invoice.status === 'Paid' ? 'secondary' : 'outline'">{{ invoice.status }}</iv-badge></td>
                <td ivTableCell class="text-right">
                  <button ivButton variant="ghost" size="sm" type="button" [attr.aria-label]="'Download ' + invoice.id" (click)="download.emit(invoice.id)">Download</button>
                </td>
              </tr>
            }
          </tbody>
        </iv-table>
      </iv-card-content>
    </iv-card>

    <ng-template #choose>
      <iv-dialog-header>
        <iv-dialog-title>Change plan</iv-dialog-title>
        <iv-dialog-description>The new price starts with the next invoice.</iv-dialog-description>
      </iv-dialog-header>
      <iv-radio-group aria-label="Plan" [value]="pick()" (valueChange)="pick.set($any($event))">
        @for (p of plans; track p.id) {
          <iv-field orientation="horizontal">
            <iv-radio-group-item [value]="p.id" [id]="'settings-05-' + p.id" />
            <label ivLabel [for]="'settings-05-' + p.id">{{ p.name }}: {{ p.price }} per month, {{ p.seats }} seats</label>
          </iv-field>
        }
      </iv-radio-group>
      <iv-dialog-footer>
        <button ivButton variant="outline" [ivDialogClose]="false">Cancel</button>
        <button ivButton data-confirm [ivDialogClose]="true">Change plan</button>
      </iv-dialog-footer>
    </ng-template>
  `,
})
export class Billing {
  readonly plan = input('team')
  readonly used = input(6)
  readonly planChanged = output<string>()
  readonly download = output<string>()

  protected readonly plans = plans
  protected readonly invoices = invoices
  protected readonly current = computed(() => plans.find((p) => p.id === this.plan()) ?? plans[0])
  protected readonly pick = signal('team')

  private readonly dialog = inject(IvDialog)
  private readonly choose = viewChild.required<TemplateRef<unknown>>('choose')

  protected open(): void {
    this.pick.set(this.plan())
    this.dialog
      .open<unknown, boolean>(this.choose())
      .afterClosed()
      .subscribe(({ result }) => {
        if (result) this.planChanged.emit(this.pick())
      })
  }
}

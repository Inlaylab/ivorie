import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { Billing } from './components/billing'

export const meta = {
  title: 'Settings 05',
  description: 'Billing settings: current plan and usage, plan change dialog, payment card and invoices.',
  category: 'settings',
  tags: ['billing', 'plan', 'invoices'],
}

/** The page. Replace the handlers with your billing calls. */
@Component({
  selector: 'app-settings-05',
  imports: [Billing],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full justify-center p-6 md:p-10' },
  template: `
    <main class="flex w-full max-w-2xl flex-col gap-6">
      <h1 class="text-2xl font-semibold">Billing</h1>
      <app-settings-05-panel [plan]="plan()" (planChanged)="plan.set($event)" (download)="download($event)" />
    </main>
  `,
})
export class Settings05 {
  protected readonly plan = signal('team')

  protected download(invoice: string): void {
    // Fetch the invoice file from your API here.
    void invoice
  }
}

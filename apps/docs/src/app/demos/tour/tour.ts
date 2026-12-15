import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvTour, IvTourStep } from '@inlaylab/ivorie/tour';

@Component({
  selector: 'demo-tour',
  imports: [IvButton, IvTour],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-md flex-col items-center gap-6">
      <div class="flex flex-wrap justify-center gap-2 rounded-lg border p-3">
        <button ivButton variant="outline" size="sm" id="tour-demo-new">New invoice</button>
        <button ivButton variant="outline" size="sm" id="tour-demo-import">Import</button>
        <button ivButton variant="outline" size="sm" id="tour-demo-reminders">Reminders</button>
      </div>
      <button ivButton (click)="open.set(true)">Show me around</button>
      <iv-tour [steps]="steps" [(open)]="open" [(step)]="index" />
    </div>
  `,
})
export default class TourDemo {
  protected readonly open = signal(false);
  protected readonly index = signal(0);
  protected readonly steps: IvTourStep[] = [
    { target: '#tour-demo-new', title: 'Create an invoice', description: 'Start from a blank invoice or copy last month.' },
    { target: '#tour-demo-import', title: 'Bring your history', description: 'Import customers and open invoices from a CSV file.' },
    { target: '#tour-demo-reminders', title: 'Chase late payments', description: 'Choose when a reminder goes out.', side: 'top' },
  ];
}

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IvKanban } from '@inlaylab/ivorie/kanban';
import { DashboardApi, Ticket } from './api';

@Component({
  selector: 'app-board-page',
  imports: [IvKanban],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-4' },
  template: `
    <h1 class="cn-font-heading text-2xl font-semibold">Board</h1>
    <h2 class="sr-only">Tickets by state</h2>
    <iv-kanban aria-label="Tickets" [(columns)]="api.board" [itemKey]="key" [itemLabel]="label">
      <ng-template let-ticket>
        <p class="text-sm font-medium">{{ ticket.title }}</p>
        <p class="text-muted-foreground mt-2 flex justify-between gap-2 text-xs">
          <span>{{ ticket.owner }}</span>
          <span class="tabular-nums">{{ ticket.id }}</span>
        </p>
      </ng-template>
    </iv-kanban>
  `,
})
export default class BoardPage {
  protected readonly api = inject(DashboardApi);
  protected readonly key = (ticket: Ticket) => ticket.id;
  protected readonly label = (ticket: Ticket) => ticket.title;
}

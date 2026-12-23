import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvKanban, IvKanbanColumn } from '@inlaylab/ivorie/kanban';

interface Ticket {
  id: string;
  title: string;
  owner: string;
}

@Component({
  selector: 'demo-kanban',
  imports: [IvKanban],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block w-full min-w-0' },
  template: `
    <iv-kanban aria-label="Release board" [(columns)]="columns" [itemKey]="key" [itemLabel]="label">
      <ng-template let-ticket>
        <p class="font-medium">{{ ticket.title }}</p>
        <p class="text-muted-foreground text-xs">{{ ticket.id }}, {{ ticket.owner }}</p>
      </ng-template>
    </iv-kanban>
  `,
})
export default class KanbanDemo {
  protected readonly columns = signal<IvKanbanColumn<Ticket>[]>([
    {
      id: 'todo',
      title: 'To do',
      items: [
        { id: 'REL-31', title: 'Add rollback button', owner: 'Ana' },
        { id: 'REL-34', title: 'Show build logs', owner: 'Ravi' },
      ],
    },
    { id: 'doing', title: 'In progress', items: [{ id: 'REL-28', title: 'Approval emails', owner: 'Mei' }] },
    { id: 'done', title: 'Done', items: [{ id: 'REL-22', title: 'Staging checks', owner: 'Tom' }] },
  ]);
  protected readonly key = (ticket: Ticket) => ticket.id;
  protected readonly label = (ticket: Ticket) => ticket.title;
}

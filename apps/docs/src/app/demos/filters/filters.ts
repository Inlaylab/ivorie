import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { IvFilterField, IvFilterRule, IvFilterView, IvFilters, ivApplyFilters } from '@inlaylab/ivorie/filters';

const ISSUES = [
  { title: 'Invoice export drops the tax column', status: 'open', points: 3, due: '2026-12-14' },
  { title: 'Add SEPA to the payment settings', status: 'progress', points: 8, due: '2026-12-21' },
  { title: 'Reminder emails send twice', status: 'open', points: 2, due: '2026-12-09' },
  { title: 'Archive closed accounts', status: 'done', points: 5, due: '2026-11-30' },
];

@Component({
  selector: 'demo-filters',
  imports: [IvFilters],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="w-full max-w-xl">
      <iv-filters [fields]="fields" [(value)]="rules" [views]="views()" (saveView)="store($event)" />
      <ul class="mt-3 divide-y rounded-lg border">
        @for (issue of shown(); track issue.title) {
          <li class="flex items-center justify-between gap-3 p-3 text-sm">
            <span>{{ issue.title }}</span>
            <span class="text-muted-foreground shrink-0 tabular-nums">{{ issue.points }} points</span>
          </li>
        } @empty {
          <li class="text-muted-foreground p-3 text-sm">No issue matches these filters.</li>
        }
      </ul>
    </div>
  `,
})
export default class FiltersDemo {
  protected readonly fields: IvFilterField[] = [
    { id: 'title', label: 'Title', type: 'text' },
    {
      id: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'open', label: 'Open' },
        { value: 'progress', label: 'In progress' },
        { value: 'done', label: 'Done' },
      ],
    },
    { id: 'points', label: 'Points', type: 'number' },
    { id: 'due', label: 'Due', type: 'date' },
  ];
  protected readonly rules = signal<IvFilterRule[]>([{ field: 'status', operator: 'is-not', value: ['done'] }]);
  protected readonly views = signal<IvFilterView[]>([
    { name: 'Large work', rules: [{ field: 'points', operator: 'gt', value: 4 }] },
  ]);
  protected readonly shown = computed(() =>
    ivApplyFilters(ISSUES, this.rules(), (issue, field) => issue[field as keyof typeof issue]),
  );

  protected store(view: IvFilterView): void {
    this.views.update((all) => [...all.filter((v) => v.name !== view.name), view]);
  }
}

import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvSortable } from '@inlaylab/ivorie/sortable';

interface Step {
  id: number;
  name: string;
  detail: string;
}

@Component({
  selector: 'demo-sortable',
  imports: [IvSortable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-sortable class="w-full max-w-sm" aria-label="Release steps" [(items)]="steps" [itemKey]="key" [itemLabel]="label">
      <ng-template let-step>
        <p class="font-medium">{{ step.name }}</p>
        <p class="text-muted-foreground text-xs">{{ step.detail }}</p>
      </ng-template>
    </iv-sortable>
  `,
})
export default class SortableDemo {
  protected readonly steps = signal<Step[]>([
    { id: 1, name: 'Run tests', detail: 'About 4 minutes' },
    { id: 2, name: 'Deploy to staging', detail: 'Needs a green build' },
    { id: 3, name: 'Ask for approval', detail: 'One reviewer' },
    { id: 4, name: 'Deploy to production', detail: 'After 14:00' },
  ]);
  protected readonly key = (step: Step) => step.id;
  protected readonly label = (step: Step) => step.name;
}

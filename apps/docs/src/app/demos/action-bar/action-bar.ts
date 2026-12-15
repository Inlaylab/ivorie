import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvActionBar } from '@inlaylab/ivorie/action-bar';
import { IvCheckbox } from '@inlaylab/ivorie/checkbox';

@Component({
  selector: 'demo-action-bar',
  imports: [IvButton, IvActionBar, IvCheckbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="w-full max-w-sm">
      <ul class="mb-3 divide-y rounded-lg border">
        @for (file of files; track file) {
          <li class="flex items-center gap-3 p-3 text-sm">
            <iv-checkbox [aria-label]="'Select ' + file" [checked]="selected().has(file)" (checkedChange)="toggle(file)" />
            {{ file }}
          </li>
        }
      </ul>
      <iv-action-bar [count]="selected().size" (cleared)="clear()">
        <button ivButton variant="ghost" size="sm">Archive</button>
        <button ivButton variant="ghost" size="sm">Download</button>
      </iv-action-bar>
    </div>
  `,
})
export default class ActionBarDemo {
  protected readonly files = ['q3-report.pdf', 'pricing.csv', 'contract.docx'];
  protected readonly selected = signal<ReadonlySet<string>>(new Set(['pricing.csv']));

  protected toggle(file: string): void {
    this.selected.update((all) => {
      const next = new Set(all);
      if (!next.delete(file)) next.add(file);
      return next;
    });
  }

  protected clear(): void {
    this.selected.set(new Set());
  }
}

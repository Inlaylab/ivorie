import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_TOOLBAR_IMPORTS } from '@inlaylab/ivorie/toolbar';

@Component({
  selector: 'demo-toolbar',
  imports: [IvButton, IV_TOOLBAR_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div ivToolbar aria-label="Release note formatting">
      <div ivToolbarGroup aria-label="Text style">
        @for (style of styles; track style) {
          <button
            ivButton
            ivToolbarButton
            size="sm"
            [variant]="active().has(style) ? 'secondary' : 'ghost'"
            [attr.aria-pressed]="active().has(style)"
            (click)="toggle(style)"
          >
            {{ style }}
          </button>
        }
      </div>
      <div ivToolbarSeparator></div>
      <button ivButton ivToolbarButton variant="ghost" size="sm">Add link</button>
      <button ivButton ivToolbarButton variant="ghost" size="sm" disabled>Redo</button>
    </div>
  `,
})
export default class ToolbarDemo {
  protected readonly styles = ['Bold', 'Italic', 'Code'];
  protected readonly active = signal<ReadonlySet<string>>(new Set(['Bold']));

  protected toggle(style: string): void {
    this.active.update((all) => {
      const next = new Set(all);
      if (!next.delete(style)) next.add(style);
      return next;
    });
  }
}

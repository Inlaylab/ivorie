import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_TOGGLE_GROUP_IMPORTS } from '@inlaylab/ivorie/toggle-group';
import { NgIcon } from '@ng-icons/core';
import { lucideBold, lucideItalic, lucideUnderline } from '@ng-icons/lucide';

@Component({
  selector: 'demo-toggle-group',
  imports: [IV_TOGGLE_GROUP_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center gap-3">
      <iv-toggle-group type="multiple" aria-label="Text format">
        <button ivToggleGroupItem value="bold" aria-label="Bold"><ng-icon [svg]="bold" size="16" /></button>
        <button ivToggleGroupItem value="italic" aria-label="Italic"><ng-icon [svg]="italic" size="16" /></button>
        <button ivToggleGroupItem value="underline" aria-label="Underline"><ng-icon [svg]="underline" size="16" /></button>
      </iv-toggle-group>
      <p class="text-muted-foreground text-sm">Pick any combination of text formats.</p>
    </div>
  `,
})
export default class ToggleGroupDemo {
  protected readonly bold = lucideBold;
  protected readonly italic = lucideItalic;
  protected readonly underline = lucideUnderline;
}

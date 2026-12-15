import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideChevronRight } from '@ng-icons/lucide';
import { IV_COLLAPSIBLE_IMPORTS } from '@inlaylab/ivorie/collapsible';

@Component({
  selector: 'demo-collapsible-disabled',
  imports: [IV_COLLAPSIBLE_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-collapsible [(open)]="open" [disabled]="true" class="w-80">
      <button ivCollapsibleTrigger class="group flex items-center gap-2 text-sm font-medium">
        Can't open
        <ng-icon [svg]="chevronRight" size="16" class="transition-transform group-data-[state=open]:rotate-90" />
      </button>
      <iv-collapsible-content>
        <p class="pt-2 text-sm text-muted-foreground">Hidden content.</p>
      </iv-collapsible-content>
    </iv-collapsible>
  `,
})
export default class CollapsibleDisabledDemo {
  protected readonly chevronRight = lucideChevronRight;

  protected readonly open = signal(false);
}

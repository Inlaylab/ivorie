import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { IV_COMMAND_IMPORTS } from '@inlaylab/ivorie/command';
import { NAV, SETTINGS } from './nav';

/** The list inside the palette's dialog. Add your own actions as more groups. */
@Component({
  selector: 'app-command-palette',
  imports: [NgIcon, IV_COMMAND_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-command>
      <iv-command-input placeholder="Search pages" aria-label="Search pages" />
      <iv-command-list aria-label="Pages">
        <iv-command-empty>No page matches.</iv-command-empty>
        <iv-command-group heading="Pages">
          @for (page of nav; track page.path) {
            <iv-command-item class="min-h-11" [value]="page.title" (select)="pick.emit(page.path)">
              <ng-icon [svg]="page.icon" size="16" />
              {{ page.title }}
            </iv-command-item>
          }
        </iv-command-group>
        <iv-command-group heading="Settings">
          @for (page of settings; track page.path) {
            <iv-command-item class="min-h-11" [value]="page.title" (select)="pick.emit(page.path)">{{ page.title }}</iv-command-item>
          }
        </iv-command-group>
      </iv-command-list>
    </iv-command>
  `,
})
export class CommandPalette {
  /** The path of the picked page. */
  readonly pick = output<string>();

  protected readonly nav = NAV;
  protected readonly settings = SETTINGS.slice(1);
}

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SETTINGS } from '../nav';

@Component({
  selector: 'app-settings-page',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 max-w-3xl flex-col gap-6' },
  template: `
    <h1 class="cn-font-heading text-2xl font-semibold">Settings</h1>
    <nav aria-label="Settings" class="flex gap-5 overflow-x-auto border-b">
      @for (page of pages; track page.path) {
        <a
          [routerLink]="page.path"
          routerLinkActive
          [routerLinkActiveOptions]="{ exact: true }"
          ariaCurrentWhenActive="page"
          class="text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:border-primary focus-visible:ring-ring/50 inline-flex min-h-11 shrink-0 items-center border-b-2 border-transparent text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-inset"
          >{{ page.title }}</a
        >
      }
    </nav>
    <router-outlet />
  `,
})
export default class SettingsPage {
  protected readonly pages = SETTINGS;
}

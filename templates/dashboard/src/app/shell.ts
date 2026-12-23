import { ChangeDetectionStrategy, Component, DestroyRef, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { lucideLogOut, lucideSearch } from '@ng-icons/lucide';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvDialog, IvDialogRef } from '@inlaylab/ivorie/dialog';
import { IvHotkeyKeys, IvHotkeys } from '@inlaylab/ivorie/hotkeys';
import { IV_SIDEBAR_IMPORTS } from '@inlaylab/ivorie/sidebar';
import { DashboardApi } from './api';
import { CommandPalette } from './command-palette';
import { NAV } from './nav';

/** The frame around every page behind sign-in: the sidebar, the top bar and the command palette. */
@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, NgIcon, IvButton, IvHotkeyKeys, IV_SIDEBAR_IMPORTS, CommandPalette],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <iv-sidebar-provider #provider style="--sidebar-width: 15rem">
      <iv-sidebar role="navigation" aria-label="Main">
        <iv-sidebar-header>
          <a routerLink="/" class="focus-visible:ring-ring/50 flex min-h-8 items-center rounded-md px-2 text-base font-semibold outline-none focus-visible:ring-3">Acme</a>
        </iv-sidebar-header>
        <iv-sidebar-content>
          <iv-sidebar-group>
            <ul ivSidebarMenu>
              @for (page of nav; track page.path) {
                <li ivSidebarMenuItem>
                  <a
                    ivSidebarMenuButton
                    class="pointer-coarse:h-11"
                    [routerLink]="page.path"
                    routerLinkActive
                    #rla="routerLinkActive"
                    [routerLinkActiveOptions]="{ exact: page.path === '/' }"
                    [isActive]="rla.isActive"
                    ariaCurrentWhenActive="page"
                    (click)="provider.sidebar.openMobile.set(false)"
                  >
                    <ng-icon [svg]="page.icon" size="16" />
                    <span>{{ page.title }}</span>
                    @if (page.path === '/inbox' && unread()) {
                      <span class="ms-auto text-xs tabular-nums">{{ unread() }}<span class="sr-only"> unread</span></span>
                    }
                  </a>
                </li>
              }
            </ul>
          </iv-sidebar-group>
        </iv-sidebar-content>
        <iv-sidebar-footer class="flex-row items-center">
          <span class="grid min-w-0 flex-1 px-2 text-sm leading-tight">
            <span class="truncate font-medium">{{ api.user().name }}</span>
            <span class="text-muted-foreground truncate text-xs">{{ api.user().email }}</span>
          </span>
          <a ivButton variant="ghost" size="icon" class="pointer-coarse:size-11" routerLink="/sign-in" aria-label="Sign out"><ng-icon [svg]="icons.signOut" size="16" /></a>
        </iv-sidebar-footer>
      </iv-sidebar>
      <main ivSidebarInset class="min-w-0">
        <div class="flex h-14 shrink-0 items-center gap-3 border-b px-4">
          <iv-sidebar-trigger class="-ms-1 pointer-coarse:size-11" />
          <button ivButton type="button" variant="outline" class="text-muted-foreground ms-auto gap-3 pointer-coarse:h-11" aria-haspopup="dialog" (click)="toggle()">
            <ng-icon [svg]="icons.search" size="16" />
            Go to a page
            <iv-hotkey-keys combo="mod+k" class="pointer-coarse:hidden" />
          </button>
        </div>
        <div class="@container flex min-w-0 flex-1 flex-col p-4 md:p-6">
          <router-outlet />
        </div>
      </main>
    </iv-sidebar-provider>

    <ng-template #palette>
      <app-command-palette (pick)="go($event)" />
    </ng-template>
  `,
})
export default class Shell {
  private readonly dialog = inject(IvDialog);
  private readonly router = inject(Router);
  private readonly palette = viewChild.required<TemplateRef<unknown>>('palette');
  private ref?: IvDialogRef;

  protected readonly api = inject(DashboardApi);
  protected readonly nav = NAV;
  protected readonly icons = { search: lucideSearch, signOut: lucideLogOut };
  protected readonly unread = computed(() => this.api.mail().filter((m) => m.unread).length);

  constructor() {
    const remove = inject(IvHotkeys).add('mod+k', () => this.toggle(), { description: 'Open the command palette', inInputs: true });
    inject(DestroyRef).onDestroy(() => {
      remove();
      this.ref?.close();
    });
  }

  protected toggle(): void {
    if (this.ref && !this.ref.closed()) return this.ref.close();
    this.ref = this.dialog.open(this.palette(), { ariaLabel: 'Go to a page', showCloseButton: false });
  }

  protected go(path: string): void {
    this.ref?.close();
    void this.router.navigateByUrl(path);
  }
}

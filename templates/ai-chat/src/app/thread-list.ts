import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { lucideMessageSquare, lucideSquarePen } from '@ng-icons/lucide';
import { IV_SIDEBAR_IMPORTS, IvSidebarService } from '@inlaylab/ivorie/sidebar';
import { IvThemeSwitcher } from '@inlaylab/ivorie/theme-switcher';
import { ChatStore } from './chat-store';

/** The sidebar: the app's name, a new chat, the threads and the theme. On phones it opens as a sheet. */
@Component({
  selector: 'app-thread-list',
  imports: [RouterLink, RouterLinkActive, NgIcon, IV_SIDEBAR_IMPORTS, IvThemeSwitcher],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The inset pane styles itself from the sidebar before it (peer-data-*), so this wrapper carries the sidebar's state.
  host: { class: 'peer contents', 'data-variant': 'inset', '[attr.data-state]': 'sidebar.state()' },
  template: `
    <iv-sidebar variant="inset" role="navigation" aria-label="Chats">
      <iv-sidebar-header>
        <ul ivSidebarMenu>
          <li ivSidebarMenuItem>
            <span class="flex h-8 items-center gap-2 px-2">
              <span class="bg-foreground text-background flex size-6 items-center justify-center rounded-md">
                <ng-icon [svg]="icons.chat" size="14" />
              </span>
              <span class="text-sm font-semibold">Chat</span>
            </span>
          </li>
          <li ivSidebarMenuItem>
            <a ivSidebarMenuButton routerLink="/" (click)="close()">
              <ng-icon [svg]="icons.new" size="16" />
              <span>New chat</span>
            </a>
          </li>
        </ul>
      </iv-sidebar-header>
      <iv-sidebar-content>
        <iv-sidebar-group>
          <iv-sidebar-group-label>Recent</iv-sidebar-group-label>
          <ul ivSidebarMenu>
            @for (t of store.threads(); track t.id) {
              <li ivSidebarMenuItem>
                <a
                  ivSidebarMenuButton
                  [routerLink]="['/c', t.id]"
                  routerLinkActive
                  #rla="routerLinkActive"
                  [isActive]="rla.isActive"
                  ariaCurrentWhenActive="page"
                  (click)="close()"
                >
                  <span class="truncate">{{ t.title }}</span>
                </a>
              </li>
            }
          </ul>
        </iv-sidebar-group>
      </iv-sidebar-content>
      <iv-sidebar-footer>
        <iv-theme-switcher />
      </iv-sidebar-footer>
    </iv-sidebar>
  `,
})
export class ThreadList {
  protected readonly store = inject(ChatStore);
  protected readonly sidebar = inject(IvSidebarService);
  protected readonly icons = { chat: lucideMessageSquare, new: lucideSquarePen };

  /** On phones the sheet closes once a chat is picked. */
  protected close(): void {
    this.sidebar.openMobile.set(false);
  }
}

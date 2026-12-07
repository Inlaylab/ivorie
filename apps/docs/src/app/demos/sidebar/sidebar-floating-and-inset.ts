import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideCalendar, lucideChevronsUpDown, lucideEllipsis, lucideFolderKanban, lucideInbox, lucideLayoutDashboard, lucidePlus, lucideSparkles, lucideUsers } from '@ng-icons/lucide';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_SIDEBAR_IMPORTS } from '@inlaylab/ivorie/sidebar';

// Floating draws the sidebar as a card; inset also sets the page in a card. Switch between them in the header.
// cookieName="" so this demo never saves its state over the site's own sidebar.
@Component({
  selector: 'demo-sidebar-floating-and-inset',
  imports: [IV_SIDEBAR_IMPORTS, IvButton, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative h-[560px] w-full transform-gpu overflow-hidden rounded-xl border">
      <iv-sidebar-provider cookieName="" class="h-full min-h-0">
        <iv-sidebar [variant]="variant()" collapsible="icon" class="h-full">
          <iv-sidebar-header>
            <ul ivSidebarMenu>
              <li ivSidebarMenuItem>
                <iv-sidebar-menu-button size="lg" tooltip="Acme Inc">
                  <span class="bg-primary text-primary-foreground flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg">
                    <ng-icon [svg]="sparkles" size="16" />
                  </span>
                  <span class="grid flex-1 text-left leading-tight">
                    <span class="truncate font-medium">Acme Inc</span>
                    <span class="text-muted-foreground truncate text-xs">Pro plan</span>
                  </span>
                  <ng-icon [svg]="chevronsUpDown" size="16" class="text-muted-foreground ml-auto" />
                </iv-sidebar-menu-button>
              </li>
            </ul>
          </iv-sidebar-header>
          <iv-sidebar-content>
            <iv-sidebar-group>
              <iv-sidebar-group-label>Workspace</iv-sidebar-group-label>
              <ul ivSidebarMenu>
                <li ivSidebarMenuItem>
                  <iv-sidebar-menu-button [isActive]="true" tooltip="Dashboard">
                    <ng-icon [svg]="layoutDashboard" size="16" /><span>Dashboard</span>
                  </iv-sidebar-menu-button>
                </li>
                <li ivSidebarMenuItem>
                  <iv-sidebar-menu-button tooltip="Inbox">
                    <ng-icon [svg]="inbox" size="16" /><span>Inbox</span>
                  </iv-sidebar-menu-button>
                  <iv-sidebar-menu-badge>12</iv-sidebar-menu-badge>
                </li>
                <li ivSidebarMenuItem>
                  <iv-sidebar-menu-button tooltip="Projects">
                    <ng-icon [svg]="folderKanban" size="16" /><span>Projects</span>
                  </iv-sidebar-menu-button>
                </li>
                <li ivSidebarMenuItem>
                  <iv-sidebar-menu-button tooltip="Calendar">
                    <ng-icon [svg]="calendar" size="16" /><span>Calendar</span>
                  </iv-sidebar-menu-button>
                </li>
                <li ivSidebarMenuItem>
                  <iv-sidebar-menu-button tooltip="Team">
                    <ng-icon [svg]="users" size="16" /><span>Team</span>
                  </iv-sidebar-menu-button>
                </li>
              </ul>
            </iv-sidebar-group>
            <iv-sidebar-group class="group-data-[collapsible=icon]:hidden">
              <iv-sidebar-group-label>Projects</iv-sidebar-group-label>
              <iv-sidebar-group-action title="Add project">
                <ng-icon [svg]="plus" size="16" /><span class="sr-only">Add project</span>
              </iv-sidebar-group-action>
              <ul ivSidebarMenu>
                @for (p of projects; track p) {
                  <li ivSidebarMenuItem>
                    <iv-sidebar-menu-button [tooltip]="p">
                      <span class="bg-muted-foreground/40 size-2 shrink-0 rounded-full"></span><span>{{ p }}</span>
                    </iv-sidebar-menu-button>
                    <iv-sidebar-menu-action [showOnHover]="true" title="More">
                      <ng-icon [svg]="ellipsis" size="16" /><span class="sr-only">More for {{ p }}</span>
                    </iv-sidebar-menu-action>
                  </li>
                }
              </ul>
            </iv-sidebar-group>
          </iv-sidebar-content>
          <iv-sidebar-footer>
            <ul ivSidebarMenu>
              <li ivSidebarMenuItem>
                <iv-sidebar-menu-button size="lg" tooltip="Maya Ross">
                  <span class="bg-muted flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium">MR</span>
                  <span class="grid flex-1 text-left leading-tight">
                    <span class="truncate font-medium">Maya Ross</span>
                    <span class="text-muted-foreground truncate text-xs">maya&#64;acme.dev</span>
                  </span>
                  <ng-icon [svg]="chevronsUpDown" size="16" class="text-muted-foreground ml-auto" />
                </iv-sidebar-menu-button>
              </li>
            </ul>
          </iv-sidebar-footer>
          <iv-sidebar-rail />
        </iv-sidebar>
        <main ivSidebarInset class="min-w-0">
          <header class="flex h-12 shrink-0 items-center gap-2 border-b px-3">
            <iv-sidebar-trigger />
            <span class="bg-border h-4 w-px shrink-0"></span>
            <span class="truncate text-sm font-medium">Dashboard</span>
            <div class="ml-auto flex gap-1" role="group" aria-label="Variant">
              @for (v of variants; track v) {
                <button ivButton size="xs" [variant]="variant() === v ? 'secondary' : 'ghost'" [attr.aria-pressed]="variant() === v" (click)="variant.set(v)">
                  {{ v === 'floating' ? 'Floating' : 'Inset' }}
                </button>
              }
            </div>
          </header>
          <div class="flex min-h-0 flex-1 flex-col gap-3 p-4">
            <div class="grid grid-cols-3 gap-3">
              @for (s of stats; track s.label) {
                <div class="bg-muted/50 rounded-xl p-3">
                  <div class="text-muted-foreground truncate text-xs">{{ s.label }}</div>
                  <div class="mt-1 text-lg font-semibold tabular-nums">{{ s.value }}</div>
                </div>
              }
            </div>
            <div class="bg-muted/50 flex-1 rounded-xl"></div>
          </div>
        </main>
      </iv-sidebar-provider>
    </div>
  `,
})
export default class SidebarFloatingAndInsetDemo {
  protected readonly sparkles = lucideSparkles;
  protected readonly chevronsUpDown = lucideChevronsUpDown;
  protected readonly layoutDashboard = lucideLayoutDashboard;
  protected readonly inbox = lucideInbox;
  protected readonly folderKanban = lucideFolderKanban;
  protected readonly calendar = lucideCalendar;
  protected readonly users = lucideUsers;
  protected readonly plus = lucidePlus;
  protected readonly ellipsis = lucideEllipsis;

  protected readonly projects = ['Website redesign', 'Mobile app', 'Brand refresh'];
  protected readonly stats = [
    { label: 'Open issues', value: '24' },
    { label: 'In review', value: '7' },
    { label: 'Shipped', value: '132' },
  ];
  protected readonly variants = ['floating', 'inset'] as const;
  protected readonly variant = signal<'floating' | 'inset'>('inset');
}

import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, isActive } from '@angular/router';
import { IvBadge } from '@inlaylab/ivorie/badge';
import {
  IvSidebarGroup, IvSidebarGroupContent, IvSidebarGroupLabel, IvSidebarMenu, IvSidebarMenuItem,
  IvSidebarService,
} from '@inlaylab/ivorie/sidebar';
import { PAGES } from '../../generated/pages';

/** Component groups, by what you build with them. A component missing here lands in "More". */
const KINDS: { label: string; slugs: string[] }[] = [
  {
    label: 'Forms and inputs',
    slugs: ['button', 'button-group', 'calendar', 'checkbox', 'color-picker', 'combobox', 'copy-button', 'date-picker', 'editable', 'field', 'file-upload', 'input', 'input-otp', 'mention', 'native-select', 'number-field', 'password-input', 'radio-group', 'rating', 'select', 'select-picker', 'slider', 'switch', 'tags-input', 'time-field', 'toggle', 'toggle-group'],
  },
  {
    label: 'Overlays and menus',
    slugs: ['alert-dialog', 'command', 'context-menu', 'dialog', 'drawer', 'dropdown-menu', 'hover-card', 'menubar', 'popover', 'sheet', 'toast', 'tooltip', 'tour'],
  },
  {
    label: 'Layout and navigation',
    slugs: ['accordion', 'aspect-ratio', 'breadcrumb', 'card', 'carousel', 'collapsible', 'hotkeys', 'item', 'navigation-menu', 'pagination', 'resizable', 'scroll-area', 'scroll-spy', 'separator', 'sidebar', 'stepper', 'tabs', 'theme-switcher', 'toolbar', 'typography'],
  },
  { label: 'Data display', slugs: ['avatar', 'badge', 'chart', 'data-table', 'description-list', 'empty', 'event-calendar', 'filters', 'icon', 'json-viewer', 'kanban', 'kbd', 'relative-time', 'sortable', 'status', 'table', 'timeline', 'tree'] },
  { label: 'AI', slugs: ['attachment', 'bubble', 'code-block', 'context-meter', 'flow', 'marker', 'message', 'message-scroller', 'model-picker', 'plan', 'prompt-input', 'questionnaire', 'reasoning', 'response', 'shimmer', 'sources', 'suggestions', 'tool', 'trace', 'trace-waterfall', 'voice-input'] },
  { label: 'Metrics', slugs: ['bar-list', 'delta', 'gauge', 'meter', 'sparkline', 'stat', 'tracker'] },
  { label: 'Effects', slugs: ['animated-number', 'background', 'border-beam', 'connector', 'device-frame', 'light-field', 'marquee', 'pattern', 'progressive-blur', 'reveal', 'spotlight', 'text-reveal', 'tilt-card'] },
  { label: 'Feedback', slugs: ['action-bar', 'alert', 'banner', 'progress', 'skeleton', 'spinner'] },
];
const components = PAGES.filter((p) => p.section === 'component');
const kinded = new Set(KINDS.flatMap((k) => k.slugs));

/** Icons for the top links only: 24px paths, stroked. */
const ICONS: Record<string, string> = {
  installation: 'M12 3v12m-5-5 5 5 5-5M5 21h14',
  theming: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-1.4-1-1.7-1-2.9 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8ZM7.5 11h.01M10.5 7h.01M15 7.5h.01',
  cli: 'm5 8 4 4-4 4m7 0h7M4 4h16v16H4z',
  mcp: 'M9 2v6m6-6v6M6 8h12v4a6 6 0 0 1-12 0V8Zm6 10v4',
  components: 'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z',
  // Lucide (ISC) shapes: book-open, square-check, server, accessibility, message-square.
  introduction: 'M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z',
  forms: 'M4 4h16v16H4zm5 8 2 2 4-4',
  'server-rendering': 'M4 3h16v8H4zm0 10h16v8H4zM8 7h.01M8 17h.01',
  accessibility: 'M12 4h.01M7 9h10m-5 0v4l-3 7m3-7 3 7',
  'migrate-2': 'M4 12h15m-6-6 6 6-6 6M4 5v14',
  'connect-a-model': 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  templates: 'M3 3h18v18H3zm0 6h18M9 21V9',
  'ai-chat-template': 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 8h8M8 12h5',
};

export const GROUPS: { label: string; pages: { slug: string; title: string; soon?: boolean }[] }[] = [
  {
    label: 'Get started',
    pages: [...PAGES.filter((p) => p.section === 'guide' && p.group === 'start')],
  },
  { label: 'Guides', pages: PAGES.filter((p) => p.section === 'guide' && p.group !== 'start') },
  ...KINDS.map((k) => ({ label: k.label, pages: components.filter((p) => k.slugs.includes(p.slug)) })),
  { label: 'More', pages: components.filter((p) => !kinded.has(p.slug)) },
  { label: 'Charts', pages: PAGES.filter((p) => p.section === 'charts') },
].filter((g) => g.pages.length);

@Component({
  selector: 'docs-site-nav',
  imports: [RouterLink, RouterLinkActive, IvBadge, IvSidebarGroup, IvSidebarGroupContent, IvSidebarGroupLabel, IvSidebarMenu, IvSidebarMenuItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Docs" class="flex flex-col gap-2 px-2">
      @if (!onComponents()) {
      <div class="relative mx-2 mb-2">
        <svg class="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          aria-label="Filter pages"
          placeholder="Filter pages"
          class="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring h-9 w-full rounded-(--docs-radius) border bg-transparent pr-3 pl-9 text-sm outline-none focus-visible:ring-1 max-md:h-11 max-md:text-base"
          [value]="query()"
          (input)="query.set($any($event.target).value)"
        />
      </div>
      }
      @for (group of groups(); track group.label) {
        <iv-sidebar-group class="py-1">
          <iv-sidebar-group-label class="text-foreground px-3 text-sm font-bold">{{ group.label }}</iv-sidebar-group-label>
          <iv-sidebar-group-content>
            <ul ivSidebarMenu class="gap-px">
              @for (page of group.pages; track page.slug) {
                <li ivSidebarMenuItem>
                  <a
                    [routerLink]="['/docs', page.slug]"
                    routerLinkActive="docs-chosen"
                    ariaCurrentWhenActive="page"
                    class="text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:ring-ring flex h-8 items-center gap-2 rounded-lg px-3 text-sm transition-colors max-md:h-11 outline-none focus-visible:ring-2"
                    (click)="closeOnMobile()"
                  >
                    @if (icons[page.slug]; as d) {
                      <svg class="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="d" /></svg>
                    }
                    {{ page.title }}
                    @if (page.soon) {
                      <iv-badge variant="secondary" class="ml-auto">Soon</iv-badge>
                    }
                  </a>
                </li>
              }
            </ul>
          </iv-sidebar-group-content>
        </iv-sidebar-group>
      } @empty {
        <p class="text-muted-foreground px-3 py-2 text-sm">No page matches "{{ query() }}".</p>
      }
    </nav>
  `,
})
export class SiteNav {
  private readonly sidebar = inject(IvSidebarService, { optional: true });

  protected readonly icons = ICONS;
  protected readonly query = signal('');
  /** The components page has its own filter: one filter per screen. */
  protected readonly onComponents = isActive('/docs/components', inject(Router), { paths: 'exact' });
  protected readonly groups = computed(() => {
    const q = this.onComponents() ? '' : this.query().trim().toLowerCase();
    if (!q) return GROUPS;
    return GROUPS.map((g) => ({ ...g, pages: g.pages.filter((p) => p.title.toLowerCase().includes(q)) })).filter(
      (g) => g.pages.length,
    );
  });

  protected closeOnMobile(): void {
    if (this.sidebar?.isMobile()) this.sidebar.openMobile.set(false);
  }
}

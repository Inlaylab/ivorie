import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { OverlayContainer } from '@angular/cdk/overlay';
import { Meta } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_DIALOG_IMPORTS } from '@inlaylab/ivorie/dialog';
import { IV_SHEET_IMPORTS } from '@inlaylab/ivorie/sheet';
import { BLOCKS } from '../../generated/blocks';
import { IVORIE } from '../../generated/cli';
import { LookBar } from '../playground/look-bar';
import { DOCS_PRESET, PlaygroundLook } from '../playground/playground-look';
import { encodePreset } from '../playground/preset-code';
import { ThemeControls } from '../playground/theme-controls';
import { Command } from '../ui/command';
import { PreviewFrame } from './preview-frame';
import { TemplateFrame } from './template-frame';
import { TEMPLATES } from './templates';

const START_CODE = encodePreset(DOCS_PRESET);

/**
 * A block or a template in a tab of its own: one bar to change its theme, then the whole screen.
 * The screen is in a frame, so the bar covers nothing and the picked theme never reaches the bar.
 */
@Component({
  selector: 'docs-view',
  imports: [RouterLink, IvButton, IV_DIALOG_IMPORTS, IV_SHEET_IMPORTS, Command, LookBar, PreviewFrame, TemplateFrame, ThemeControls],
  providers: [PlaygroundLook],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'docs-chrome bg-background text-foreground flex h-svh flex-col' },
  template: `
    @if (screen(); as s) {
      <header class="flex shrink-0 items-center gap-2 px-4 py-2" data-testid="view-bar">
        <h1 class="font-display me-2 min-w-0 truncate text-base font-extrabold max-sm:sr-only">
          <a class="hover:text-(--brand)" [routerLink]="s.page">{{ s.title }}</a>
        </h1>
        <docs-look-bar [look]="look" name="view" full />
        <button ivButton type="button" variant="ghost" size="icon" class="shrink-0 max-md:size-11" aria-label="All theme settings" title="All theme settings" [ivSheetTrigger]="settings" data-testid="settings">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 5h-7M10 5H3M21 12h-9M8 12H3M21 19h-5M12 19H3M14 3v4M8 10v4M16 17v4" />
          </svg>
        </button>
        <button ivButton type="button" class="ms-auto shrink-0 max-md:h-11" [ivDialogTrigger]="code" data-testid="get-code">Get code</button>
      </header>
      <main class="min-h-0 flex-1">
        @if (s.kind === 'template') {
          <docs-template-frame class="h-full" [name]="s.name" [code]="look.code()" [label]="s.title + ', live'" />
        } @else {
          <docs-preview-frame class="h-full" [path]="'preview/block/' + s.name" [code]="look.code()" [label]="s.title + ', live'" />
        }
      </main>

      <ng-template #settings>
        <iv-sheet-header>
          <iv-sheet-title>Theme settings</iv-sheet-title>
          <iv-sheet-description>The screen changes as you pick.</iv-sheet-description>
        </iv-sheet-header>
        <!-- docs-see-through: no dark layer over the screen while its colors are picked (styles.css). -->
        <div class="docs-see-through relative min-h-0 flex-1 overflow-y-auto px-4 pb-6">
          <docs-theme-controls [look]="look" name="view" [icons]="s.kind === 'block'" />
        </div>
      </ng-template>

      <ng-template #code>
        <iv-dialog-header>
          <iv-dialog-title>Get the code</iv-dialog-title>
          <iv-dialog-description>{{ s.title }}, in the theme you see.</iv-dialog-description>
        </iv-dialog-header>
        <ol class="flex min-w-0 flex-col gap-4" data-testid="steps">
          @for (step of steps(); track step.command) {
            <li class="flex min-w-0 flex-col gap-2">
              <span class="text-sm font-bold">{{ step.label }}</span>
              <docs-command [title]="step.command" [command]="step.command" />
            </li>
          }
        </ol>
      </ng-template>
    } @else {
      <main class="p-4">
        <h1 class="font-display text-2xl font-extrabold">No such screen</h1>
        <p class="mt-2"><a class="underline underline-offset-4" routerLink="/blocks">Browse the blocks</a></p>
      </main>
    }
  `,
})
export default class ViewPage {
  protected readonly look = inject(PlaygroundLook);
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.paramMap);

  protected readonly screen = computed(() => {
    const kind = this.params()?.get('kind');
    const name = this.params()?.get('name');
    const template = kind === 'template' ? TEMPLATES.find((t) => t.name === name) : undefined;
    if (template) return { kind, name: template.name, title: template.title, page: '/docs/templates', command: template.command };
    const block = kind === 'block' ? BLOCKS.find((b) => b.name === name) : undefined;
    return block && { kind, name: block.name, title: block.title, page: `/blocks/${block.name}`, command: `${IVORIE} add ${block.name}` };
  });

  /** The commands, in order. A template is a whole app in the default theme; a block needs an app with a theme first. */
  protected readonly steps = computed(() => {
    const s = this.screen();
    if (!s) return [];
    const code = this.look.code() === START_CODE ? null : this.look.code();
    if (s.kind === 'block')
      return [
        { label: 'Set up your app in this theme', command: code ? `${IVORIE} init --theme ${code}` : `${IVORIE} init` },
        { label: 'Add the block', command: s.command },
      ];
    return [{ label: 'Make the app', command: s.command }, ...(code ? [{ label: 'In its folder, set this theme', command: `${IVORIE} apply ${code}` }] : [])];
  });

  constructor() {
    inject(Meta).updateTag({ name: 'robots', content: 'noindex' });
    const router = inject(Router);
    const overlays = inject(OverlayContainer);
    const destroy = inject(DestroyRef);
    const ready = signal(false);
    afterNextRender(() => {
      // The bar's menus and sheets belong to the site. The screen keeps its own inside the frame.
      const layer = overlays.getContainerElement().classList;
      layer.add('docs-chrome');
      destroy.onDestroy(() => layer.remove('docs-chrome'));
      this.look.load(this.route.snapshot.queryParamMap.get('preset'));
      ready.set(true);
    });
    // The look lives in the address, so a copied link opens the same screen in the same theme.
    effect(() => {
      const preset = this.look.code() === START_CODE ? null : this.look.code();
      if (ready()) void router.navigate([], { relativeTo: this.route, queryParams: { preset }, replaceUrl: true });
    });
  }
}

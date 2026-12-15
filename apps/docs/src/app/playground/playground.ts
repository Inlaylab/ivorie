import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  Injector,
  TemplateRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { OverlayContainer } from '@angular/cdk/overlay';
import { ActivatedRoute, Router } from '@angular/router';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_DROPDOWN_MENU_IMPORTS } from '@inlaylab/ivorie/dropdown-menu';
import { IV_DIALOG_IMPORTS, IvDialog } from '@inlaylab/ivorie/dialog';
import { IvKbd } from '@inlaylab/ivorie/kbd';
import { IV_SELECT_IMPORTS } from '@inlaylab/ivorie/select';
import { IV_SHEET_IMPORTS } from '@inlaylab/ivorie/sheet';
import { type KeyMessage, shortcutKey } from '../preview/keys';
import { PREVIEW_WIDTHS, PreviewFrame, type PreviewWidth } from '../preview/preview-frame';
import { TemplateFrame } from '../preview/template-frame';
import { TEMPLATES } from '../preview/templates';
import { CopyButton } from '../ui/copy-button';
import { LookBar } from './look-bar';
import { ThemeControls } from './theme-controls';
import { ThemePicker } from './theme-picker';
import { Appearance } from '../shell/appearance';
import { DOCS_PRESET, PREVIEW_ICONS, PlaygroundLook, type LockKey } from './playground-look';
import { DEFAULT_PRESET, DIALS, SHARED_DIALS, encodePreset, type DialKey, type Preset } from './preset-code';
import { ACCENTS, BASE_COLORS, FONTS, RADII, THEMES, THEME_DIALS, THEME_INFO, THEME_ORDER, type ThemeName } from '../../generated/looks';
import { THEME_LIST } from '../shell/appearance-options';
import { IVORIE } from '../../generated/cli';
import { Command } from '../ui/command';

// Where the playground starts: the default theme, also what `ivorie init` does on its own. No ?preset=, no --theme.
const START_CODE = encodePreset(DOCS_PRESET);
type Target = 'new' | 'existing';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' ');
/** The fields the rail lists when they differ from the theme, in rail order, with their names. */
const CHANGE_FIELDS: [keyof Preset, string][] = [
  ['baseColor', 'Base'],
  ['accent', 'Accent'],
  ['chartColor', 'Charts'],
  ['menuAccent', 'Menu highlight'],
  ['font', 'Font'],
  ['fontHeading', 'Heading font'],
  ['fontMono', 'Mono font'],
  ['radius', 'Radius'],
  ['iconLibrary', 'Icons'],
  ['density', 'Density'],
  ['contrast', 'Contrast'],
  ['motion', 'Motion'],
  ['panels', 'Panels'],
  ['rim', 'Rim'],
  ['shadow', 'Shadow'],
  ['blur', 'Blur'],
  ['ambient', 'Ambient'],
];

@Component({
  selector: 'docs-playground',
  imports: [
    Command,
    NgTemplateOutlet,
    IvButton,
    IV_DIALOG_IMPORTS,
    IV_DROPDOWN_MENU_IMPORTS,
    IV_SHEET_IMPORTS,
    CopyButton,
    LookBar,
    ThemeControls,
    ThemePicker,
    PreviewFrame,
    TemplateFrame,
    IvKbd,
    IV_SELECT_IMPORTS,
  ],
  providers: [PlaygroundLook, PREVIEW_ICONS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Focus: the site header is gone, so the page takes the whole height.
  host: { class: 'docs-rail flex h-[calc(100svh-var(--header-height))] w-full flex-col gap-4 pb-20 lg:pb-0', '[style.height]': "focus() ? '100svh' : null" },
  template: `
    <h1 class="sr-only">Playground</h1>
    <!-- The biggest choice gets one click: every theme as a live tile. -->
    @if (!focus()) {
    <docs-theme-picker [look]="look" name="pg" lockable class="min-w-0 shrink-0 px-(--docs-gutter) pt-2" />

    <!-- One bar: the look on the left, the preview and the code on the right. Phones have the bar at the bottom. -->
    <div data-testid="pg-bar" class="flex shrink-0 flex-wrap items-center gap-2 px-(--docs-gutter)">
      <button ivButton type="button" variant="outline" class="max-lg:hidden" [attr.aria-expanded]="customize()" aria-controls="pg-panel" (click)="customize.set(!customize())" data-testid="customize">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 5h-7M10 5H3M21 12h-9M8 12H3M21 19h-5M12 19H3M14 3v4M8 10v4M16 17v4" />
        </svg>
        Customize
      </button>
      <docs-look-bar [look]="look" name="pg" />
      <span class="flex-1 max-lg:hidden"></span>
      <!-- The screen to judge the look on: the component wall, a whole page or a whole app. -->
      <iv-select [value]="screen()" (valueChange)="setScreen($event)" data-testid="screen">
        <iv-select-trigger class="w-36" aria-label="Screen" />
        <iv-select-content class="docs-chrome">
          <iv-select-group>
            <iv-select-label>Screens</iv-select-label>
            @for (v of screens; track v.value) {
              <iv-select-item [value]="v.value">{{ v.label }}</iv-select-item>
            }
          </iv-select-group>
          <iv-select-separator />
          <iv-select-group>
            <iv-select-label>Whole apps</iv-select-label>
            @for (t of templates; track t.name) {
              <iv-select-item [value]="'app-' + t.name">{{ t.title }} app</iv-select-item>
            }
          </iv-select-group>
        </iv-select-content>
      </iv-select>
      <div role="radiogroup" aria-label="Preview width" class="docs-seg hidden md:flex">
        @for (w of widths; track w.value) {
          <label [title]="w.label">
            <input type="radio" class="sr-only" name="pg-width" [attr.aria-label]="w.label" [value]="w.value" [checked]="width() === w.value" (change)="width.set(w.value)" />
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              @switch (w.value) {
                @case ('desktop') { <path d="M3 4h18v12H3zM8 20h8M12 16v4" /> }
                @case ('tablet') { <path d="M5 3h14v18H5zM11 18h2" /> }
                @default { <path d="M7 3h10v18H7zM11 18h2" /> }
              }
            </svg>
          </label>
        }
      </div>
      <button
        ivButton
        type="button"
        variant="ghost"
        class="aria-pressed:bg-(--docs-chosen) aria-pressed:text-(--docs-on-chosen) max-md:h-11"
        data-testid="compare"
        title="Compare with another theme"
        [attr.aria-pressed]="compare()"
        (click)="compare.set(!compare())"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" /><path d="M12 4v16" />
        </svg>
        Compare
      </button>
      <button
        ivButton
        type="button"
        variant="ghost"
        class="max-md:hidden"
        data-testid="focus"
        title="Only the preview (F)"
        (click)="focus.set(true)"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
        </svg>
        Focus
      </button>
      @if (compare()) {
        <iv-select [value]="other()" (valueChange)="setOther($any($event))">
          <iv-select-trigger class="w-28" aria-label="Compare with" />
          <iv-select-content class="docs-chrome">
            @for (t of otherThemes(); track t.name) {
              <iv-select-item [value]="t.name">{{ t.label }}</iv-select-item>
            }
          </iv-select-content>
        </iv-select>
      }
      <!-- Shuffle and Copy link are used often: on the bar. The rare action sits behind one button. -->
      <button ivButton type="button" variant="ghost" class="max-lg:hidden" data-testid="shuffle" title="Shuffle the look (S)" (click)="shuffle()">
        <ng-container [ngTemplateOutlet]="shuffleIcon" />Shuffle
      </button>
      <button ivButton type="button" variant="ghost" class="max-lg:hidden" data-testid="copy-link" (click)="copyLink()">
        <ng-container [ngTemplateOutlet]="linkIcon" />{{ linkCopied() ? 'Copied' : 'Copy link' }}
      </button>
      <iv-dropdown-menu class="max-lg:hidden">
        <button ivButton ivDropdownMenuTrigger type="button" variant="ghost" size="icon" aria-label="More actions" data-testid="more">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></svg>
        </button>
        <iv-dropdown-menu-content align="end" class="docs-chrome">
          <iv-dropdown-menu-item (select)="openKeys()">
            Keyboard shortcuts<iv-dropdown-menu-shortcut>?</iv-dropdown-menu-shortcut>
          </iv-dropdown-menu-item>
        </iv-dropdown-menu-content>
      </iv-dropdown-menu>
      <button ivButton class="max-lg:hidden" [ivDialogTrigger]="codeDialog">Get code</button>
    </div>

    }

    <div class="flex min-h-0 flex-1">
    <!-- Every setting, closed at first: the preview keeps the full width until you ask. Phones have a sheet. -->
    <aside id="pg-panel" aria-labelledby="pg-title" class="hidden min-h-0 w-[calc(19rem+var(--docs-gutter))] shrink-0 flex-col ps-(--docs-gutter) pe-4" [class.lg:flex]="customize() && !focus()">
      <div class="flex items-center justify-between pb-2">
        <h2 id="pg-title" class="font-display text-2xl leading-tight font-bold">Customize</h2>
        <button ivButton variant="ghost" size="icon-sm" aria-label="Reset to default" [disabled]="isDefault()" (click)="reset()" data-testid="reset">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />
          </svg>
        </button>
      </div>
      <!-- What you changed from the theme, one chip each: the quickest way back from ten clicks. -->
      @if (changes().length) {
        <div data-testid="changed" class="flex flex-col gap-2 pb-4">
          <span class="text-muted-foreground text-sm">Changed from {{ themeLabel() }}</span>
          <ul class="flex flex-wrap gap-1">
            @for (c of changes(); track c.key) {
              <li [attr.data-field]="c.key" class="bg-muted inline-flex items-center gap-1 rounded-(--docs-radius) py-1 pr-1 pl-3 text-sm">
                <span class="text-muted-foreground">{{ c.label }}</span>
                <span class="text-foreground font-bold">{{ c.value }}</span>
                <button
                  type="button"
                  class="text-muted-foreground hover:text-foreground focus-visible:outline-ring grid size-6 place-items-center rounded-(--docs-radius) focus-visible:outline-2"
                  [attr.aria-label]="'Reset ' + c.label.toLowerCase()"
                  (click)="undo(c.key)"
                >
                  <svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
                </button>
              </li>
            }
          </ul>
        </div>
      }
      <!-- relative: the controls' sr-only inputs are absolute; positioned here, they stay inside this scroll clip. -->
      <div data-testid="controls-scroll" class="no-scrollbar relative -mx-1 min-h-0 flex-1 overflow-y-auto px-1 py-2">
        <docs-theme-controls [look]="look" name="rail" [icons]="!app()" />
      </div>

    </aside>

    <!-- The frame in the picked look. Nothing of the site leaks in. -->
    <section aria-label="Preview" class="flex min-w-0 flex-1 flex-col">
      <!-- Compare: a second frame on top, clipped to the right of the divider. Same screen, same width, another theme. -->
      <div #frames class="relative min-h-0 flex-1">
        @if (focus()) {
          <button ivButton type="button" variant="outline" size="sm" class="docs-chrome absolute top-1 right-4 z-30" data-testid="focus-exit" title="Back to the playground (Esc)" (click)="focus.set(false)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m14 10 7-7M20 10h-6V4M3 21l7-7M4 14h6v6" />
            </svg>
            Exit focus
          </button>
        }
        @if (app(); as name) {
          <docs-template-frame class="absolute inset-0" [name]="name" [code]="look.code()" [width]="width()" label="Preview" />
        } @else {
          <docs-preview-frame class="absolute inset-0" [path]="path()" [code]="look.code()" [width]="width()" label="Preview" />
        }
        @if (compare()) {
          <div data-testid="compare-frame" class="absolute inset-0" [style.clip-path]="'inset(0 0 0 ' + split() + '%)'">
            @if (app(); as name) {
              <docs-template-frame class="h-full" [name]="name" [code]="otherCode()" [width]="width()" [label]="'Preview in ' + otherLabel()" />
            } @else {
              <docs-preview-frame class="h-full" [path]="path()" [code]="otherCode()" [width]="width()" [label]="'Preview in ' + otherLabel()" />
            }
          </div>
          <span class="bg-foreground text-background pointer-events-none absolute bottom-4 left-4 z-10 rounded-(--docs-radius) px-3 py-1 text-sm font-bold">Your look</span>
          <span class="bg-foreground text-background pointer-events-none absolute right-4 bottom-4 z-10 rounded-(--docs-radius) px-3 py-1 text-sm font-bold">{{ otherLabel() }}</span>
          <div
            role="separator"
            tabindex="0"
            aria-orientation="vertical"
            aria-label="Compare divider"
            aria-valuemin="10"
            aria-valuemax="90"
            [attr.aria-valuenow]="split()"
            class="focus-visible:outline-ring absolute inset-y-0 z-20 w-8 -translate-x-1/2 cursor-ew-resize touch-none focus-visible:outline-2"
            [style.left.%]="split()"
            (keydown)="nudge($event)"
            (pointerdown)="drag($event)"
          >
            <span class="bg-foreground absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2" aria-hidden="true"></span>
            <span class="bg-foreground text-background absolute top-1/2 left-1/2 grid size-8 -translate-1/2 place-items-center rounded-(--docs-radius)" aria-hidden="true">
              <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 7-5 5 5 5M15 7l5 5-5 5" /></svg>
            </span>
          </div>
        }
      </div>
    </section>
    </div>

    <!-- Small screens: the controls open in a sheet; the actions stay in a bar. -->
    @if (!focus()) {
    <div class="bg-background fixed inset-x-0 bottom-0 z-20 flex h-20 items-center gap-1 px-(--docs-gutter) lg:hidden">
      <button ivButton variant="outline" class="h-11" [ivSheetTrigger]="sheet" [ivSheetConfig]="{ side: 'bottom' }">Customize</button>
      <span class="flex-1"></span>
      <ng-container [ngTemplateOutlet]="actions" />
    </div>
    }
    <ng-template #sheet>
      <iv-sheet-header>
        <iv-sheet-title>Customize</iv-sheet-title>
        <iv-sheet-description>The preview changes behind this panel.</iv-sheet-description>
      </iv-sheet-header>
      <div class="docs-see-through relative flex max-h-[60svh] flex-col overflow-y-auto px-4 pb-6">
        <docs-theme-controls [look]="look" name="sheet" [icons]="!app()" />
      </div>
    </ng-template>

    <ng-template #shuffleIcon>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m18 14 4 4-4 4" /><path d="m18 2 4 4-4 4" /><path d="M2 18h1.97a4 4 0 0 0 3.3-1.7l5.45-8.6a4 4 0 0 1 3.3-1.7H22" /><path d="M2 6h1.97a4 4 0 0 1 3.3 1.7l.4.63" /><path d="M22 18h-6.04a4 4 0 0 1-3.3-1.8l-.36-.45" />
      </svg>
    </ng-template>

    <ng-template #linkIcon>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    </ng-template>

    <!-- Phones and tablets: the bar under the preview. -->
    <ng-template #actions>
      <button ivButton variant="ghost" class="size-11" (click)="copyLink()" aria-label="Copy link" data-testid="copy-link-bar">
        <ng-container [ngTemplateOutlet]="linkIcon" />
      </button>
      <button ivButton variant="ghost" class="size-11" (click)="shuffle()" aria-label="Shuffle the look" data-testid="shuffle-bar">
        <ng-container [ngTemplateOutlet]="shuffleIcon" />
      </button>
      <button ivButton class="h-11 px-5" [ivDialogTrigger]="codeDialog" data-testid="get-code">Get code</button>
    </ng-template>
    <span class="sr-only" aria-live="polite">{{ linkCopied() ? 'Link copied' : commandCopied() ? 'Command copied' : '' }}</span>

    <ng-template #codeDialog>
      <iv-dialog-header>
        <iv-dialog-title>Get the code</iv-dialog-title>
        <iv-dialog-description>{{
          target() === 'new'
            ? 'Run it in your Angular app. It sets up Tailwind, the theme and this look.'
            : 'Run it in an app that has Ivorie. It rewrites the theme and the style.'
        }}</iv-dialog-description>
      </iv-dialog-header>
      <div class="flex min-w-0 flex-col gap-4">
        <div role="radiogroup" aria-label="Install into" class="docs-seg flex self-start">
          @for (t of targets; track t.value) {
            <label>
              <input type="radio" class="sr-only" name="code-target" [value]="t.value" [checked]="target() === t.value" (change)="target.set(t.value)" />
              {{ t.label }}
            </label>
          }
        </div>
        <docs-command data-testid="command" [title]="command()" [command]="command()" label="Copy command" />
        <div class="flex flex-col gap-1.5">
          <span class="text-sm font-bold">Preset code</span>
          <docs-command data-testid="preset-code" [command]="look.code()" [prompt]="false" label="Copy preset code" />
        </div>
        <div class="flex min-w-0 flex-col gap-1.5">
          <span class="text-sm font-bold">theme.css variables</span>
          <div class="relative min-w-0">
            <pre data-testid="code-box" class="docs-pane max-h-[40svh] overflow-auto rounded-(--docs-radius) p-4 font-mono text-sm leading-relaxed"><code>{{ look.css() }}</code></pre>
            <docs-copy-button class="absolute top-2 right-2" [text]="look.css()" label="Copy CSS" />
          </div>
        </div>
      </div>
    </ng-template>

    <ng-template #keysDialog>
      <iv-dialog-header>
        <iv-dialog-title>Keyboard shortcuts</iv-dialog-title>
        <iv-dialog-description>Single keys. They do nothing while a field has focus.</iv-dialog-description>
      </iv-dialog-header>
      <dl data-testid="shortcuts" class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2.5 text-sm">
        @for (k of shortcuts; track k.key) {
          <dt><kbd ivKbd>{{ k.key }}</kbd></dt>
          <dd class="text-foreground">{{ k.label }}</dd>
        }
      </dl>
    </ng-template>
  `,
})
export default class PlaygroundPage {
  protected readonly look = inject(PlaygroundLook);
  private readonly appearance = inject(Appearance);
  private readonly doc = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  /** False until the URL preset is read in the browser, so the server markup and the first client render match. */
  private readonly ready = signal(false);

  protected readonly targets: { value: Target; label: string }[] = [
    { value: 'new', label: 'New app' },
    { value: 'existing', label: 'Existing app' },
  ];
  protected readonly target = signal<Target>('new');
  protected readonly widths = PREVIEW_WIDTHS;
  protected readonly width = signal<PreviewWidth>('desktop');
  protected readonly linkCopied = signal(false);
  protected readonly isDefault = computed(() => this.look.code() === START_CODE);
  protected readonly command = computed(() => {
    const code = this.isDefault() ? null : this.look.code();
    if (this.target() === 'existing') return `${IVORIE} apply ${code ?? 'default'}`;
    return code ? `${IVORIE} init --theme ${code}` : `${IVORIE} init`;
  });

  /** True while the panel with every setting is open. Wide screens only. */
  protected readonly customize = signal(false);

  /** The screens to judge a look on: the wall, or a whole page from projects/blocks. Whole apps are the templates. */
  protected readonly screens = [
    { value: 'wall', label: 'Wall' },
    { value: 'dashboard-01', label: 'Dashboard' },
    { value: 'login-03', label: 'Sign in' },
    { value: 'sidebar-07', label: 'App shell' },
  ];
  protected readonly templates = TEMPLATES;
  protected readonly screen = signal('wall');
  protected setScreen(value: string | null): void {
    if (value) this.screen.set(value);
  }
  /** The template on show, if the screen is a whole app. */
  protected readonly app = computed(() => TEMPLATES.find((t) => `app-${t.name}` === this.screen())?.name);
  protected readonly path = computed(() => (this.screen() === 'wall' ? 'preview/scene/wall' : `preview/block/${this.screen()}`));

  protected readonly themeLabel = computed(() => THEME_LIST.find((x) => x.name === this.look.preset().theme)?.label ?? this.look.preset().theme);

  /** Compare: your look on the left, another theme on the right of a divider. */
  protected readonly compare = signal(false);
  /** Only the preview: no site header, theme tiles, bar or rail. Page state, not in the URL. */
  protected readonly focus = signal(false);
  /** The theme to compare with; null follows the theme after yours. */
  private readonly picked = signal<ThemeName | null>(null);
  protected readonly other = computed<ThemeName>(() => {
    const mine = this.look.themeName();
    const pick = this.picked();
    if (pick && pick !== mine) return pick;
    return THEME_ORDER[(THEME_ORDER.indexOf(mine ?? THEME_ORDER[0]) + 1) % THEME_ORDER.length];
  });
  protected readonly otherThemes = computed(() => THEME_ORDER.filter((t) => t !== this.look.themeName()).map((name) => ({ name, label: THEME_INFO[name].label })));
  protected readonly otherLabel = computed(() => THEME_INFO[this.other()].label);
  protected readonly otherCode = computed(() => encodePreset(THEMES[this.other()]));
  protected setOther(name: ThemeName): void {
    this.picked.set(name);
  }
  /** Where the divider sits, in percent of the frame. */
  protected readonly split = signal(50);
  private readonly frames = viewChild<ElementRef<HTMLElement>>('frames');

  protected nudge(event: KeyboardEvent): void {
    const step = { ArrowLeft: -5, ArrowRight: 5, Home: -100, End: 100 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    this.split.update((x) => Math.min(90, Math.max(10, x + step)));
  }

  /** Drags the divider. Pointer capture keeps the moves coming while the pointer is over a frame. */
  protected drag(event: PointerEvent): void {
    const box = this.frames()?.nativeElement;
    const handle = event.currentTarget as HTMLElement;
    if (!box) return;
    handle.setPointerCapture?.(event.pointerId);
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      this.split.set(Math.round(Math.min(90, Math.max(10, ((e.clientX - r.left) / r.width) * 100))));
    };
    const up = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
  }

  /** Both frames show the same part of the page: a scroll in one scrolls the other. */
  private syncCompareScroll(): void {
    afterRenderEffect((onCleanup) => {
      // A new screen can bring new frames.
      this.screen();
      if (!this.compare()) return;
      const frames = [...(this.frames()?.nativeElement.querySelectorAll('iframe') ?? [])];
      if (frames.length < 2) return;
      let busy = false;
      const follow = (from: HTMLIFrameElement, to: HTMLIFrameElement) => () => {
        if (busy) return;
        busy = true;
        try {
          to.contentWindow?.scrollTo(from.contentWindow?.scrollX ?? 0, from.contentWindow?.scrollY ?? 0);
        } catch {
          // A frame that is not ready yet: the next scroll syncs it.
        }
        requestAnimationFrame(() => (busy = false));
      };
      const pairs = [follow(frames[0], frames[1]), follow(frames[1], frames[0])];
      const hook = () =>
        frames.forEach((f, i) => {
          try {
            f.contentWindow?.addEventListener('scroll', pairs[i]);
          } catch {
            // Not loaded yet: its load event hooks it.
          }
        });
      hook();
      frames.forEach((f) => f.addEventListener('load', hook));
      onCleanup(() =>
        frames.forEach((f, i) => {
          f.removeEventListener('load', hook);
          try {
            f.contentWindow?.removeEventListener('scroll', pairs[i]);
          } catch {
            // The frame is gone.
          }
        }),
      );
    });
  }

  /** The fields you changed from the theme you picked, in rail order. */
  protected readonly changes = computed(() => {
    const t = this.look.themeName();
    if (!t) return [];
    const base = THEMES[t];
    const p = this.look.preset();
    return CHANGE_FIELDS.filter(([key]) => p[key] !== base[key]).map(([key, label]) => ({ key, label, value: cap(p[key]) }));
  });
  protected undo(key: keyof Preset): void {
    const t = this.look.themeName();
    if (t) this.look.set({ [key]: THEMES[t][key] });
  }

  protected readonly shortcuts = [
    { key: 'T', label: 'Next theme' },
    { key: 'D', label: 'Dark or light mode' },
    { key: 'S', label: 'Shuffle the look' },
    { key: 'C', label: 'Copy the init command' },
    { key: 'F', label: 'Focus on the preview (Esc leaves)' },
    { key: '?', label: 'Show these shortcuts' },
  ];
  private readonly dialog = inject(IvDialog);
  private readonly keysDialog = viewChild.required<TemplateRef<unknown>>('keysDialog');
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected openKeys(): void {
    this.dialog.open(this.keysDialog());
  }

  /** Single-key shortcuts on the page and in its preview frames (see shortcutKey). */
  private listenForKeys(): void {
    const run = (key: string): boolean => {
      const act: Record<string, () => void> = {
        f: () => this.focus.set(!this.focus()),
        ...(this.focus() && { escape: () => this.focus.set(false) }),
        t: () => this.look.pickTheme(THEME_ORDER[(THEME_ORDER.indexOf(this.look.themeName() ?? THEME_ORDER[THEME_ORDER.length - 1]) + 1) % THEME_ORDER.length]),
        d: () => this.appearance.toggle(),
        s: () => this.shuffle(),
        c: () => void this.copyCommand(),
        '?': () => this.openKeys(),
      };
      act[key]?.();
      return key in act;
    };
    const onKey = (e: KeyboardEvent) => {
      const key = shortcutKey(e);
      if (key && run(key)) e.preventDefault();
    };
    this.doc.addEventListener('keydown', onKey);
    // After a click in the preview its keys stay in the frame, which passes them up.
    const win = this.doc.defaultView!;
    const host: HTMLElement = this.host.nativeElement;
    const onMessage = (e: MessageEvent<Partial<KeyMessage>>) => {
      if (e.origin !== win.location.origin || e.data?.type !== 'ivorie-preview-key' || typeof e.data.key !== 'string') return;
      if ([...host.querySelectorAll('iframe')].some((f) => f.contentWindow === e.source)) run(e.data.key);
    };
    win.addEventListener('message', onMessage);
    this.destroyRef.onDestroy(() => {
      this.doc.removeEventListener('keydown', onKey);
      win.removeEventListener('message', onMessage);
    });
  }

  constructor() {
    // Focus hides the site header, which lives outside this page: a class on <html> reaches it.
    const root = this.doc.documentElement;
    effect(() => root.classList.toggle('docs-focus', this.focus()));
    // Each Focus button goes away when pressed: give focus to the one that takes its place, if focus was lost.
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const injector = inject(Injector);
    let wasFocus = this.focus();
    effect(() => {
      const on = this.focus();
      if (on === wasFocus) return;
      wasFocus = on;
      afterNextRender(
        () => {
          const now = this.doc.activeElement;
          if (now && now !== this.doc.body) return;
          host.querySelector<HTMLElement>(on ? '[data-testid="focus-exit"]' : '[data-testid="focus"]')?.focus();
        },
        { injector },
      );
    });
    inject(DestroyRef).onDestroy(() => root.classList.remove('docs-focus'));
    // Every menu, dialog and sheet here belongs to the site: previews keep theirs inside their frames.
    const overlays = inject(OverlayContainer);
    afterNextRender(() => {
      overlays.getContainerElement().classList.add('docs-chrome');
      this.destroyRef.onDestroy(() => overlays.getContainerElement().classList.remove('docs-chrome'));
      const query = this.route.snapshot.queryParamMap;
      this.look.load(query.get('preset'));
      this.ready.set(true);
      this.listenForKeys();
    });
    this.syncCompareScroll();
    // The look lives in the URL, so a link shares it. The default look has no query.
    effect(() => {
      const preset = this.isDefault() ? null : this.look.code();
      if (!this.ready()) return;
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { preset },
        replaceUrl: true,
      });
    });
  }

  protected reset(): void {
    this.look.load(null);
  }

  /** The URL already holds the preset. */
  protected readonly commandCopied = signal(false);

  /** The bar's main action: the command that installs this exact setup. */
  protected async copyCommand(): Promise<void> {
    try {
      await this.doc.defaultView!.navigator.clipboard.writeText(this.command());
      this.commandCopied.set(true);
      setTimeout(() => this.commandCopied.set(false), 1500);
    } catch {
      // Clipboard blocked: the command is shown in the Get code dialog, selectable.
    }
  }

  protected async copyLink(): Promise<void> {
    try {
      const win = this.doc.defaultView!;
      await win.navigator.clipboard.writeText(win.location.href);
      this.linkCopied.set(true);
      setTimeout(() => this.linkCopied.set(false), 1500);
    } catch {
      // Clipboard blocked: the link is in the address bar.
    }
  }

  /**
   * A random theme, colors, radius, fonts and dials. Locked choices and the icon set stay.
   * A dial the theme does not take keeps the theme's own value. Never the look already showing.
   */
  shuffle(random: () => number = Math.random): void {
    const any = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)];
    const fonts = FONTS.map((f) => f.name);
    const monos = FONTS.filter((f) => f.type === 'mono').map((f) => f.name);
    const before = this.look.code();
    for (let i = 0; i < 10 && this.look.code() === before; i++) {
      const now = this.look.preset();
      const locks = this.look.locks();
      const keep = <K extends keyof Preset>(key: K, value: Preset[K]) => (locks.has(key as LockKey) ? now[key] : value);
      const theme = keep('theme', any(THEME_LIST).name);
      const own = THEMES[theme as ThemeName] ?? DEFAULT_PRESET;
      const takes = THEME_DIALS[theme] ?? SHARED_DIALS;
      const dials = Object.fromEntries(
        (Object.keys(DIALS) as DialKey[]).map((d) => [d, keep(d, takes.includes(d) ? any(DIALS[d]) : own[d])]),
      );
      // Every font key is set, locked or not, so a new theme does not bring its own fonts over a lock.
      this.look.set({
        theme,
        baseColor: keep('baseColor', any(BASE_COLORS).name),
        // Half the time the base color's own ink, so plain looks still come up.
        accent: keep('accent', random() < 0.5 ? 'base' : any(ACCENTS).name),
        chartColor: keep('chartColor', random() < 0.5 ? 'accent' : any(ACCENTS).name),
        menuAccent: keep('menuAccent', any(['subtle', 'bold'])),
        radius: keep('radius', any(Object.keys(RADII))),
        font: keep('font', any(['system', ...fonts])),
        // Half the time the headings keep the body font, and code keeps the system mono.
        fontHeading: keep('fontHeading', random() < 0.5 ? 'inherit' : any(fonts)),
        fontMono: keep('fontMono', random() < 0.5 ? 'system' : any(monos)),
        ...dials,
      });
    }
  }
}

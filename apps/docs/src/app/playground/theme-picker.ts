import { ChangeDetectionStrategy, Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { THEMES, THEME_ORDER, type ThemeName } from '../../generated/looks';
import { Appearance } from '../shell/appearance';
import { THEME_LIST } from '../shell/appearance-options';
import { IV_SELECT_IMPORTS } from '@inlaylab/ivorie/select';
import { LockToggle } from './lock-toggle';
import { previewVars, type PlaygroundLook } from './playground-look';

/**
 * The theme picker, one for the whole site. A row of tiles, each drawn in its theme's colors and radius.
 * `dropdown`, for a bar over a preview: each item has three colour dots and one word.
 */
@Component({
  selector: 'docs-theme-picker',
  imports: [IV_SELECT_IMPORTS, LockToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @if (dropdown()) {
      <div data-testid="theme-select">
        <iv-select [value]="look().themeName() ?? ''" (valueChange)="pickFromList($event)">
          <iv-select-trigger class="w-full" aria-label="Theme" />
          <iv-select-content class="docs-chrome max-h-[min(28rem,70svh)]">
            @for (t of themes; track t.name) {
              <iv-select-item [value]="t.name" [title]="t.note">
                <!-- The theme's ground, accent and a chart color, from its own default colors. -->
                <span class="flex shrink-0 gap-1" [style]="vars()[t.name]" aria-hidden="true">
                  <span class="docs-theme-dot" style="background: var(--background)"></span>
                  <span class="docs-theme-dot" style="background: var(--primary)"></span>
                  <span class="docs-theme-dot" style="background: var(--chart-3)"></span>
                </span>
                {{ t.label }}
                <!-- Drawn by CSS: the trigger shows the item's text, so the word stays out of it. -->
                <span class="docs-glyph text-muted-foreground ml-auto pl-3 text-sm" [attr.data-glyph]="t.tag" aria-hidden="true"></span>
              </iv-select-item>
            }
          </iv-select-content>
        </iv-select>
      </div>
    } @else {
      <div class="flex items-center gap-3">
      <div role="radiogroup" aria-label="Theme" class="docs-theme-row scroll-fade-x min-w-0 flex-1">
        @for (t of themes; track t.name) {
          <label class="docs-theme-option" [title]="t.note">
            <input
              type="radio"
              class="sr-only"
              [name]="name() + '-theme'"
              [value]="t.name"
              [attr.aria-label]="t.label"
              [attr.aria-description]="t.note"
              [checked]="look().themeName() === t.name"
              (change)="look().pickTheme(t.name)"
            />
            <!-- Drawn from the theme's own colors, radius and edges: no theme sheet loads until one is picked. -->
            <span data-testid="theme-preview" [attr.data-theme]="t.name" class="docs-theme-frame" [style]="vars()[t.name]" aria-hidden="true">
              <span class="docs-theme-pane">
                <span class="docs-theme-seg"><span data-on></span><span></span></span>
                <span class="docs-theme-button"></span>
                <span class="docs-theme-bar"></span>
              </span>
            </span>
            <span class="docs-theme-name truncate">{{ t.label }}</span>
          </label>
        }
      </div>
      @if (lockable()) {
        <docs-lock [look]="look()" key="theme" label="theme" />
      }
      </div>
    }
  `,
})
export class ThemePicker {
  readonly look = input.required<PlaygroundLook>();
  /** Radio group name prefix. Unique per instance on the page. */
  readonly name = input.required<string>();
  /** A dropdown; otherwise one row of tiles. */
  readonly dropdown = input(false, { transform: booleanAttribute });
  /** A lock after the tiles, for the playground's Shuffle. */
  readonly lockable = input(false, { transform: booleanAttribute });

  private readonly appearance = inject(Appearance);

  protected readonly themes = THEME_ORDER.map((name) => ({ ...THEME_LIST.find((t) => t.name === name)!, name }));
  /** The dropdown's values are THEME_ORDER names, so the cast holds. */
  protected pickFromList(name: string | null): void {
    if (name) this.look().pickTheme(name as ThemeName);
  }

  /** Each tile's inline vars for the current mode. Density is left out, so every tile keeps one size. */
  protected readonly vars = computed(() => {
    const dark = this.appearance.dark();
    return Object.fromEntries(THEME_ORDER.map((n) => [n, previewVars({ ...THEMES[n], density: 'default' }, dark)]));
  });
}

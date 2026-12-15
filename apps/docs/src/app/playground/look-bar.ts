import { ChangeDetectionStrategy, Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_SELECT_IMPORTS } from '@inlaylab/ivorie/select';
import { THEMES } from '../../generated/looks';
import { Appearance } from '../shell/appearance';
import type { PlaygroundLook } from './playground-look';
import type { Preset } from './preset-code';
import { ACCENT_OPTIONS } from './theme-controls';
import { ThemePicker } from './theme-picker';

/** Corners and spacing in one choice. Default is the theme's own. */
const SHAPES: { name: string; label: string; patch: Partial<Preset> }[] = [
  { name: 'default', label: 'Default', patch: {} },
  { name: 'compact', label: 'Compact', patch: { density: 'compact' } },
  { name: 'sharp', label: 'Sharp', patch: { radius: 'none' } },
  { name: 'soft', label: 'Soft', patch: { radius: 'large', density: 'roomy' } },
];

/**
 * The quick look controls over a preview: shape and accent, for the playground and the full-screen view.
 * Everything else is in ThemeControls.
 */
@Component({
  selector: 'docs-look-bar',
  imports: [IvButton, IV_SELECT_IMPORTS, ThemePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The controls are items of the page's own bar.
  host: { class: 'contents' },
  template: `
    @if (full()) {
      <docs-theme-picker [look]="look()" [name]="name()" dropdown class="w-28 shrink-0 sm:w-32" />
    }
    <div role="radiogroup" aria-label="Shape" class="docs-seg hidden lg:flex">
      @for (s of shapes; track s.name) {
        <label>
          <input type="radio" class="sr-only" [name]="name() + '-shape'" [value]="s.name" [checked]="shape() === s.name" (change)="pickShape(s.patch)" />
          {{ s.label }}
        </label>
      }
    </div>
    <div class="hidden shrink-0 md:block" data-testid="bar-accent">
      <iv-select [value]="look().preset().accent" (valueChange)="pickAccent($event)">
        <iv-select-trigger class="w-36" aria-label="Accent">
          <span class="docs-color-chip" [style.background]="accentColor()" aria-hidden="true"></span>
        </iv-select-trigger>
        <iv-select-content class="docs-chrome max-h-[min(24rem,70svh)]">
          @for (o of accents; track o.name) {
            <iv-select-item [value]="o.name">
              <span class="docs-color-chip" [style.background]="o.color" aria-hidden="true"></span>
              {{ o.label }}
            </iv-select-item>
          }
        </iv-select-content>
      </iv-select>
    </div>
    @if (full()) {
    <button ivButton type="button" variant="ghost" size="icon" class="shrink-0 max-md:size-11" aria-label="Toggle dark mode" title="Light or dark" data-testid="bar-mode" (click)="appearance.toggle()">
      <svg class="dark:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
      <svg class="hidden dark:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    </button>
    }
  `,
})
export class LookBar {
  readonly look = input.required<PlaygroundLook>();
  /** Radio group name prefix. Unique per instance on the page. */
  readonly name = input.required<string>();
  /** For a page without the site header and the theme tiles: adds the theme dropdown and light or dark. */
  readonly full = input(false, { transform: booleanAttribute });

  protected readonly appearance = inject(Appearance);
  protected readonly shapes = SHAPES;
  protected readonly accents = ACCENT_OPTIONS;
  protected readonly accentColor = computed(() => ACCENT_OPTIONS.find((a) => a.name === this.look().preset().accent)?.color ?? 'transparent');

  /** The theme's own corners and spacing. */
  private readonly own = computed(() => {
    const { radius, density } = THEMES[this.look().themeName() ?? 'nacre'];
    return { radius, density };
  });
  /** The shape on show; none after a radius or spacing picked by hand. */
  protected readonly shape = computed(() => {
    const p = this.look().preset();
    return SHAPES.find(({ patch }) => {
      const want = { ...this.own(), ...patch };
      return want.radius === p.radius && want.density === p.density;
    })?.name;
  });

  protected pickShape(patch: Partial<Preset>): void {
    this.look().set({ ...this.own(), ...patch });
  }

  protected pickAccent(accent: string | null): void {
    if (accent) this.look().set({ accent });
  }
}

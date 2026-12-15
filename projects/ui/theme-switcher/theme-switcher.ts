import { ChangeDetectionStrategy, Component, DOCUMENT, DestroyRef, afterNextRender, computed, effect, inject, input, model, signal, viewChild } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select'
import { IV_TOGGLE_GROUP_IMPORTS, IvToggleGroup, ToggleGroupValue } from '@inlaylab/ivorie/toggle-group'

export type IvColorMode = 'light' | 'dark' | 'system'

/**
 * Light, dark or system, and a theme pick when `themes` is set. It puts `.dark` and `.theme-<name>` on
 * `<html>` and keeps the choice in localStorage under `storageKey`.
 */
@Component({
  selector: 'iv-theme-switcher',
  imports: [...IV_TOGGLE_GROUP_IMPORTS, ...IV_NATIVE_SELECT_IMPORTS],
  host: { 'data-slot': 'theme-switcher', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-toggle-group variant="outline" size="sm" [spacing]="0" [value]="mode()" (valueChange)="pickMode($event)" aria-label="Color mode">
      <button ivToggleGroupItem value="light">Light</button>
      <button ivToggleGroupItem value="dark">Dark</button>
      <button ivToggleGroupItem value="system">System</button>
    </iv-toggle-group>
    @if (themes().length) {
      <iv-native-select size="sm">
        <select ivNativeSelect aria-label="Theme" (change)="theme.set($any($event.target).value)">
          @for (name of themes(); track name) {
            <option ivNativeSelectOption [value]="name" [selected]="name === theme()">{{ name }}</option>
          }
        </select>
      </iv-native-select>
    }
  `,
})
export class IvThemeSwitcher {
  readonly mode = model<IvColorMode>('system')
  readonly theme = model('')
  /** Theme names the app has loaded. Empty hides the theme pick. */
  readonly themes = input<readonly string[]>([])
  readonly storageKey = input('iv-theme')
  readonly class = input('')

  private readonly doc = inject(DOCUMENT)
  private readonly group = viewChild.required(IvToggleGroup)
  /** False on the server and until the saved choice is read, so nothing is overwritten before. */
  private readonly ready = signal(false)
  private readonly prefersDark = signal(false)
  protected readonly classes = computed(() => cn('inline-flex flex-wrap items-center gap-2', this.class()))

  constructor() {
    const destroy = inject(DestroyRef)
    afterNextRender(() => {
      const view = this.doc.defaultView!
      const media = view.matchMedia?.('(prefers-color-scheme: dark)')
      if (media) {
        const follow = () => this.prefersDark.set(media.matches)
        follow()
        media.addEventListener?.('change', follow)
        destroy.onDestroy(() => media.removeEventListener?.('change', follow))
      }
      try {
        const saved = JSON.parse(view.localStorage.getItem(this.storageKey()) ?? '{}')
        if (['light', 'dark', 'system'].includes(saved.mode)) this.mode.set(saved.mode)
        if (this.themes().includes(saved.theme)) this.theme.set(saved.theme)
      } catch {
        // Storage blocked or bad JSON: keep the inputs.
      }
      this.ready.set(true)
    })

    effect(() => {
      if (!this.ready()) return
      const [mode, theme, themes] = [this.mode(), this.theme(), this.themes()]
      const root = this.doc.documentElement
      const dark = mode === 'dark' || (mode === 'system' && this.prefersDark())
      root.classList.toggle('dark', dark)
      root.style.colorScheme = dark ? 'dark' : 'light'
      if (theme) for (const name of themes) root.classList.toggle(`theme-${name}`, name === theme)
      try {
        this.doc.defaultView!.localStorage.setItem(this.storageKey(), JSON.stringify({ mode, theme }))
      } catch {
        // Storage blocked: the choice lasts until reload.
      }
    })
  }

  protected pickMode(value: ToggleGroupValue): void {
    // A second click on the pressed item gives null: one mode is always on, so press it again.
    if (value) this.mode.set(value as IvColorMode)
    else this.group().writeValue(this.mode())
  }
}

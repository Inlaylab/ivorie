import { ChangeDetectionStrategy, Component, computed, output, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IvLabel } from '@inlaylab/ivorie/input'
import { IV_RADIO_GROUP_IMPORTS } from '@inlaylab/ivorie/radio-group'

export interface Appearance {
  theme: string
  density: string
  radius: string
  accent: string
}

const CHOICES: { key: keyof Appearance; label: string; options: { value: string; label: string }[] }[] = [
  { key: 'theme', label: 'Theme', options: [{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'System' }] },
  { key: 'density', label: 'Density', options: [{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }] },
  { key: 'radius', label: 'Corners', options: [{ value: '0rem', label: 'Square' }, { value: '0.625rem', label: 'Soft' }, { value: '1rem', label: 'Round' }] },
  { key: 'accent', label: 'Accent', options: [1, 2, 3, 4, 5].map((n) => ({ value: `var(--chart-${n})`, label: `Accent ${n}` })) },
]

/** The sample shows the choice. Your app applies it in `changed`. */
@Component({
  selector: 'app-settings-04-panel',
  imports: [IvButton, IV_CARD_IMPORTS, IV_FIELD_IMPORTS, IvLabel, IV_RADIO_GROUP_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-6' },
  template: `
    <iv-card>
      <iv-card-content>
        <iv-field-group>
          @for (choice of choices; track choice.key) {
            <fieldset ivFieldSet>
              <legend ivFieldLegend [id]="'settings-04-' + choice.key">{{ choice.label }}</legend>
              <iv-radio-group class="flex flex-wrap gap-4" [attr.aria-labelledby]="'settings-04-' + choice.key" [value]="value()[choice.key]" (valueChange)="set(choice.key, $event)">
                @for (option of choice.options; track option.value; let i = $index) {
                  <span class="flex items-center gap-2">
                    <iv-radio-group-item [value]="option.value" [id]="'settings-04-' + choice.key + '-' + i" />
                    <label ivLabel [for]="'settings-04-' + choice.key + '-' + i">
                      @if (choice.key === 'accent') {
                        <span class="size-4 rounded-full border" [style.background]="option.value" aria-hidden="true"></span>
                        <span class="sr-only">{{ option.label }}</span>
                      } @else {
                        {{ option.label }}
                      }
                    </label>
                  </span>
                }
              </iv-radio-group>
            </fieldset>
          }
        </iv-field-group>
      </iv-card-content>
    </iv-card>

    <section aria-label="Sample" data-sample [class.dark]="value().theme === 'dark'" [style.--radius]="value().radius">
      <iv-card>
        <iv-card-header>
          <iv-card-title>Release notes</iv-card-title>
          <iv-card-description>A sample card with your choices.</iv-card-description>
        </iv-card-header>
        <iv-card-content [class]="compact() ? 'flex flex-col gap-1 text-sm' : 'flex flex-col gap-3'">
          <p>Search now matches file names.</p>
          <p>Exports keep comments.</p>
          <span class="h-1.5 w-24 rounded-full" [style.background]="value().accent" aria-hidden="true"></span>
          <button ivButton type="button" class="self-start" [size]="compact() ? 'sm' : 'default'">Read more</button>
        </iv-card-content>
      </iv-card>
    </section>
  `,
})
export class AppearanceSettings {
  readonly changed = output<Appearance>()

  protected readonly choices = CHOICES
  protected readonly value = signal<Appearance>({ theme: 'system', density: 'comfortable', radius: '0.625rem', accent: 'var(--chart-1)' })
  protected readonly compact = computed(() => this.value().density === 'compact')

  protected set(key: keyof Appearance, next: unknown): void {
    this.value.update((v) => ({ ...v, [key]: next as string }))
    this.changed.emit(this.value())
  }
}

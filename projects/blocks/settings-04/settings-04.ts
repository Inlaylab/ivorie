import { ChangeDetectionStrategy, Component } from '@angular/core'
import { AppearanceSettings } from './components/appearance-settings'

export const meta = {
  title: 'Settings 04',
  description: 'Appearance settings: theme, density, corner radius and accent, with a live sample.',
  category: 'settings',
  tags: ['appearance', 'theme', 'preferences'],
}

/** The page. Pass your data in and handle the outputs. */
@Component({
  selector: 'app-settings-04',
  imports: [AppearanceSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full justify-center p-6 md:p-10' },
  template: `
    <main class="flex w-full max-w-2xl flex-col gap-6">
      <h1 class="text-2xl font-semibold">Appearance</h1>
      <app-settings-04-panel />
    </main>
  `,
})
export class Settings04 {}

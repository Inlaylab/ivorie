import { ChangeDetectionStrategy, Component } from '@angular/core'
import { SecuritySettings } from './components/security-settings'

export const meta = {
  title: 'Settings 02',
  description: 'Security settings: change password, two-factor switch, sessions and account deletion.',
  category: 'settings',
  tags: ['security', 'password', 'sessions'],
}

/** The page. Pass your data in and handle the outputs. */
@Component({
  selector: 'app-settings-02',
  imports: [SecuritySettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full justify-center p-6 md:p-10' },
  template: `
    <main class="flex w-full max-w-2xl flex-col gap-6">
      <h1 class="text-2xl font-semibold">Security</h1>
      <app-settings-02-panel />
    </main>
  `,
})
export class Settings02 {}

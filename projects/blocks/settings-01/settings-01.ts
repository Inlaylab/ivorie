import { ChangeDetectionStrategy, Component } from '@angular/core'
import { ProfileSettings } from './components/profile-settings'

export const meta = {
  title: 'Settings 01',
  description: 'Profile settings: photo upload, name, username, email and a short bio.',
  category: 'settings',
  tags: ['profile', 'account', 'form'],
}

/** The page. Pass your data in and handle the outputs. */
@Component({
  selector: 'app-settings-01',
  imports: [ProfileSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full justify-center p-6 md:p-10' },
  template: `
    <main class="flex w-full max-w-2xl flex-col gap-6">
      <h1 class="text-2xl font-semibold">Profile</h1>
      <app-settings-01-panel />
    </main>
  `,
})
export class Settings01 {}

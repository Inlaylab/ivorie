import { ChangeDetectionStrategy, Component } from '@angular/core'
import { NotificationSettings } from './components/notification-settings'

export const meta = {
  title: 'Settings 03',
  description: 'Notification settings: email and push switches, a digest choice and mute all.',
  category: 'settings',
  tags: ['notifications', 'switch', 'preferences'],
}

/** The page. Pass your data in and handle the outputs. */
@Component({
  selector: 'app-settings-03',
  imports: [NotificationSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full justify-center p-6 md:p-10' },
  template: `
    <main class="flex w-full max-w-2xl flex-col gap-6">
      <h1 class="text-2xl font-semibold">Notifications</h1>
      <app-settings-03-panel />
    </main>
  `,
})
export class Settings03 {}

import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { ApiKeys } from './components/api-keys'
import { keys } from './data'

export const meta = {
  title: 'Settings 07',
  description: 'API key settings: list keys, create one and copy the secret once, revoke with a confirm.',
  category: 'settings',
  tags: ['api keys', 'tokens', 'developer'],
}

/** The page. Replace the handlers with your API calls. */
@Component({
  selector: 'app-settings-07',
  imports: [ApiKeys],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full justify-center p-6 md:p-10' },
  template: `
    <main class="flex w-full max-w-3xl flex-col gap-6">
      <h1 class="text-2xl font-semibold">API keys</h1>
      <app-settings-07-panel [keys]="keys()" [secret]="secret()" (created)="create($event)" (revoked)="revoke($event)" />
    </main>
  `,
})
export class Settings07 {
  protected readonly keys = signal(keys)
  protected readonly secret = signal('')

  protected create(name: string): void {
    // Create the key on your server and show the secret it returns. Never make secrets in the browser.
    this.secret.set('sk_example_replace_me')
    this.keys.update((list) => [...list, { id: String(list.length + 1), name, hint: 'sk_…e_me', created: 'Today', lastUsed: 'Never', scopes: ['read'] }])
  }

  protected revoke(id: string): void {
    this.keys.update((list) => list.filter((k) => k.id !== id))
  }
}

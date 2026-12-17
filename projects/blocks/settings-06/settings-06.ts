import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { Team } from './components/team'
import { Member, members } from './data'

export const meta = {
  title: 'Settings 06',
  description: 'Team settings: invite by email, change roles, resend invites and remove members.',
  category: 'settings',
  tags: ['team', 'members', 'roles'],
}

/** The page. Replace the handlers with your API calls. */
@Component({
  selector: 'app-settings-06',
  imports: [Team],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full justify-center p-6 md:p-10' },
  template: `
    <main class="flex w-full max-w-3xl flex-col gap-6">
      <h1 class="text-2xl font-semibold">Team</h1>
      <app-settings-06-panel [members]="members()" (invited)="invite($event)" (roleChanged)="setRole($event)" (removed)="remove($event)" />
    </main>
  `,
})
export class Settings06 {
  protected readonly members = signal(members)

  protected invite(emails: string[]): void {
    this.members.update((list) => [...list, ...emails.map((email): Member => ({ email, name: email, role: 'Member', status: 'Invited' }))])
  }

  protected setRole(change: { email: string; role: Member['role'] }): void {
    this.members.update((list) => list.map((m) => (m.email === change.email ? { ...m, role: change.role } : m)))
  }

  protected remove(email: string): void {
    this.members.update((list) => list.filter((m) => m.email !== email))
  }
}

import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { MagicLinkForm } from './components/magic-link-form'

export const meta = {
  title: 'Magic link 01',
  description: 'Sign in with a link sent by email, with a sent state and a resend button.',
  category: 'login',
  tags: ['auth', 'magic link', 'email'],
}

/** The page. Replace the handlers with your auth calls. */
@Component({
  selector: 'app-magic-link-01',
  imports: [MagicLinkForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full items-center justify-center p-6 md:p-10' },
  template: `
    <div class="w-full max-w-sm">
      <app-magic-link-01-form [sentTo]="sentTo()" (submitted)="send($event)" (resend)="send($event)" (reset)="sentTo.set(null)" />
    </div>
  `,
})
export class MagicLink01 {
  protected readonly sentTo = signal<string | null>(null)

  protected send(email: string): void {
    // Ask your auth API to mail the sign-in link here.
    this.sentTo.set(email)
  }
}

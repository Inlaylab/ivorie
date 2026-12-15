import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { ForgotPasswordForm } from './components/forgot-password-form'

export const meta = {
  title: 'Forgot password 01',
  description: 'Ask for a password reset link, then tell the person to check their email.',
  category: 'login',
  tags: ['auth', 'password', 'reset'],
}

/** The page. Replace the handler with your auth call. */
@Component({
  selector: 'app-forgot-password-01',
  imports: [ForgotPasswordForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full items-center justify-center p-6 md:p-10' },
  template: `
    <div class="w-full max-w-sm">
      <app-forgot-password-01-form [sentTo]="sentTo()" (submitted)="send($event)" (reset)="sentTo.set(null)" />
    </div>
  `,
})
export class ForgotPassword01 {
  protected readonly sentTo = signal<string | null>(null)

  protected send(email: string): void {
    // Call your auth API here. Say it was sent even for an unknown address, so accounts stay private.
    this.sentTo.set(email)
  }
}

import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { VerifyForm } from './components/verify-form'

export const meta = {
  title: 'Verify 01',
  description: 'Enter a 6-digit code from an email, with a resend button that waits between sends.',
  category: 'login',
  tags: ['auth', 'verify', 'code'],
}

/** The page. Replace the handlers with your auth calls. */
@Component({
  selector: 'app-verify-01',
  imports: [VerifyForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full items-center justify-center p-6 md:p-10' },
  template: `
    <div class="w-full max-w-sm">
      <app-verify-01-form email="ada@example.com" [error]="error()" (submitted)="verify($event)" (resend)="resend()" />
    </div>
  `,
})
export class Verify01 {
  protected readonly error = signal<string | null>(null)

  protected verify(code: string): void {
    // Check the code with your auth API here. Set `error` when it is wrong.
    void code
    this.error.set(null)
  }

  protected resend(): void {
    // Ask your auth API to mail a new code here.
    this.error.set(null)
  }
}

import { ChangeDetectionStrategy, Component } from '@angular/core'
import { TwoFactorForm, TwoFactorValue } from './components/two-factor-form'

export const meta = {
  title: 'Two-factor 01',
  description: 'A second sign-in step with an authenticator app, a text message or a backup code.',
  category: 'login',
  tags: ['auth', '2fa', 'security'],
}

/** The page. Replace the handlers with your auth calls. */
@Component({
  selector: 'app-two-factor-01',
  imports: [TwoFactorForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full items-center justify-center p-6 md:p-10' },
  template: `
    <div class="w-full max-w-sm">
      <app-two-factor-01-form (submitted)="verify($event)" (sendSms)="sendSms()" />
    </div>
  `,
})
export class TwoFactor01 {
  protected verify(value: TwoFactorValue): void {
    // Check the code with your auth API here, then navigate.
    void value
  }

  protected sendSms(): void {
    // Ask your auth API to text a code here.
  }
}

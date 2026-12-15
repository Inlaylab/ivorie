import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, output, signal } from '@angular/core'
import { IV_ALERT_IMPORTS } from '@inlaylab/ivorie/alert'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IV_INPUT_OTP_IMPORTS, REGEXP_ONLY_DIGITS } from '@inlaylab/ivorie/input-otp'

const WAIT = 30

/** Email code check. Your app handles `submitted` and `resend`, and sets `pending` and `error`. */
@Component({
  selector: 'app-verify-01-form',
  imports: [IV_ALERT_IMPORTS, IvButton, IV_CARD_IMPORTS, IV_FIELD_IMPORTS, IV_INPUT_OTP_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-6' },
  template: `
    <iv-card>
      <iv-card-header>
        <iv-card-title>Verify your email</iv-card-title>
        <iv-card-description>Enter the 6-digit code we sent to {{ email() }}.</iv-card-description>
      </iv-card-header>
      <iv-card-content>
        <form (submit)="submit($event)" novalidate>
          <iv-field-group>
            @if (error()) {
              <iv-alert variant="destructive">
                <iv-alert-description>{{ error() }}</iv-alert-description>
              </iv-alert>
            }
            <iv-field [invalid]="incomplete()">
              <label ivLabel for="verify-01-code">Code</label>
              <iv-input-otp id="verify-01-code" [maxLength]="6" [pattern]="digits" [value]="code()" (valueChange)="type($event)">
                <iv-input-otp-group>
                  @for (slot of slots; track slot) {
                    <iv-input-otp-slot [index]="slot" />
                  }
                </iv-input-otp-group>
              </iv-input-otp>
              <iv-field-error [message]="incomplete() ? 'Enter all 6 digits.' : ''" />
            </iv-field>
            <iv-field>
              <button ivButton type="submit" [disabled]="pending()">{{ pending() ? 'Checking…' : 'Verify' }}</button>
              <button ivButton variant="ghost" type="button" [disabled]="wait() > 0" (click)="again()">
                {{ wait() > 0 ? 'Resend in ' + wait() + 's' : 'Resend code' }}
              </button>
              <p class="sr-only" aria-live="polite">{{ wait() > 0 ? 'A new code was sent.' : '' }}</p>
            </iv-field>
          </iv-field-group>
        </form>
      </iv-card-content>
    </iv-card>
  `,
})
export class VerifyForm {
  readonly email = input('your email')
  readonly pending = input(false)
  readonly error = input<string | null>(null)
  readonly submitted = output<string>()
  readonly resend = output<void>()

  protected readonly digits = REGEXP_ONLY_DIGITS
  protected readonly slots = [0, 1, 2, 3, 4, 5]
  protected readonly code = signal('')
  protected readonly incomplete = signal(false)
  protected readonly wait = signal(0)
  private timer: ReturnType<typeof setInterval> | undefined

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer))
  }

  protected type(code: string): void {
    this.code.set(code)
    this.incomplete.set(false)
  }

  protected submit(event: Event): void {
    event.preventDefault()
    this.incomplete.set(this.code().length < 6)
    if (!this.incomplete() && !this.pending()) this.submitted.emit(this.code())
  }

  protected again(): void {
    this.resend.emit()
    this.wait.set(WAIT)
    this.timer = setInterval(() => {
      this.wait.update((s) => s - 1)
      if (this.wait() <= 0) clearInterval(this.timer)
    }, 1000)
  }
}

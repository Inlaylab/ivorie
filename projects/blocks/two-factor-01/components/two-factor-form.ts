import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core'
import { IV_ALERT_IMPORTS } from '@inlaylab/ivorie/alert'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IV_INPUT_OTP_IMPORTS, REGEXP_ONLY_DIGITS } from '@inlaylab/ivorie/input-otp'
import { IV_RADIO_GROUP_IMPORTS } from '@inlaylab/ivorie/radio-group'

export type TwoFactorMethod = 'app' | 'sms' | 'backup'

export interface TwoFactorValue {
  method: TwoFactorMethod
  code: string
}

const METHODS: { value: TwoFactorMethod; label: string; hint: string }[] = [
  { value: 'app', label: 'Authenticator app', hint: 'Enter the 6-digit code from your app.' },
  { value: 'sms', label: 'Text message', hint: 'We text a 6-digit code to the number ending in 42.' },
  { value: 'backup', label: 'Backup code', hint: 'Enter one of the codes you saved at setup.' },
]

/** Second sign-in step. Your app handles `submitted` and `sendSms`, and sets `pending` and `error`. */
@Component({
  selector: 'app-two-factor-01-form',
  imports: [IV_ALERT_IMPORTS, IvButton, IV_CARD_IMPORTS, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS, IV_INPUT_OTP_IMPORTS, IV_RADIO_GROUP_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-6' },
  template: `
    <iv-card>
      <iv-card-header>
        <iv-card-title>Two-factor sign in</iv-card-title>
        <iv-card-description>Choose how to confirm it is you.</iv-card-description>
      </iv-card-header>
      <iv-card-content>
        <form (submit)="submit($event)" novalidate>
          <iv-field-group>
            @if (error()) {
              <iv-alert variant="destructive">
                <iv-alert-description>{{ error() }}</iv-alert-description>
              </iv-alert>
            }
            <iv-radio-group aria-label="Method" [value]="method()" (valueChange)="choose($event)">
              @for (m of methods; track m.value) {
                <iv-field orientation="horizontal">
                  <iv-radio-group-item [value]="m.value" [id]="'two-factor-01-' + m.value" />
                  <label ivLabel [for]="'two-factor-01-' + m.value">{{ m.label }}</label>
                </iv-field>
              }
            </iv-radio-group>
            <iv-field [invalid]="incomplete()">
              <label ivLabel for="two-factor-01-code">Code</label>
              @if (method() === 'backup') {
                <input ivInput id="two-factor-01-code" autocomplete="off" [value]="code()" (input)="type($any($event.target).value)" [attr.aria-invalid]="incomplete() || null" />
              } @else {
                <iv-input-otp id="two-factor-01-code" [maxLength]="6" [pattern]="digits" [value]="code()" (valueChange)="type($event)">
                  <iv-input-otp-group>
                    @for (slot of slots; track slot) {
                      <iv-input-otp-slot [index]="slot" />
                    }
                  </iv-input-otp-group>
                </iv-input-otp>
              }
              <p ivFieldDescription aria-live="polite">{{ current().hint }}</p>
              <iv-field-error [message]="incomplete() ? 'Enter the whole code.' : ''" />
            </iv-field>
            <iv-field>
              <button ivButton type="submit" [disabled]="pending()">{{ pending() ? 'Checking…' : 'Verify' }}</button>
              @if (method() === 'sms') {
                <button ivButton variant="outline" type="button" (click)="sendSms.emit()">Text me a code</button>
              }
            </iv-field>
          </iv-field-group>
        </form>
      </iv-card-content>
    </iv-card>
  `,
})
export class TwoFactorForm {
  readonly pending = input(false)
  readonly error = input<string | null>(null)
  readonly submitted = output<TwoFactorValue>()
  readonly sendSms = output<void>()

  protected readonly digits = REGEXP_ONLY_DIGITS
  protected readonly slots = [0, 1, 2, 3, 4, 5]
  protected readonly methods = METHODS
  protected readonly method = signal<TwoFactorMethod>('app')
  protected readonly current = computed(() => METHODS.find((m) => m.value === this.method())!)
  protected readonly code = signal('')
  protected readonly incomplete = signal(false)

  protected choose(method: unknown): void {
    this.method.set(method as TwoFactorMethod)
    this.type('')
  }

  protected type(code: string): void {
    this.code.set(code)
    this.incomplete.set(false)
  }

  protected submit(event: Event): void {
    event.preventDefault()
    const code = this.code().trim()
    this.incomplete.set(this.method() === 'backup' ? !code : code.length < 6)
    if (!this.incomplete() && !this.pending()) this.submitted.emit({ method: this.method(), code })
  }
}

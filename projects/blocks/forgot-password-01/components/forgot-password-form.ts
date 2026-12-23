import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input, output, signal, viewChild } from '@angular/core'
import { RouterLink } from '@angular/router'
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { IV_ALERT_IMPORTS } from '@inlaylab/ivorie/alert'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'

/** Reset link form. Your app handles `submitted`, and sets `sentTo` once the mail is on its way. */
@Component({
  selector: 'app-forgot-password-01-form',
  imports: [ReactiveFormsModule, IV_ALERT_IMPORTS, IvButton, IV_CARD_IMPORTS, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-6' },
  template: `
    <iv-card>
      @if (sentTo()) {
        <iv-card-header>
          <iv-card-title #sentTitle tabindex="-1" class="outline-none">Check your email</iv-card-title>
          <iv-card-description>If an account exists for {{ sentTo() }}, a reset link is on its way.</iv-card-description>
        </iv-card-header>
        <iv-card-content>
          <button ivButton variant="outline" type="button" class="w-full" (click)="reset.emit()">Use a different email</button>
        </iv-card-content>
      } @else {
        <iv-card-header>
          <iv-card-title>Reset your password</iv-card-title>
          <iv-card-description>Enter your account email and we will send a reset link.</iv-card-description>
        </iv-card-header>
        <iv-card-content>
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <iv-field-group>
              @if (error()) {
                <iv-alert variant="destructive">
                  <iv-alert-description>{{ error() }}</iv-alert-description>
                </iv-alert>
              }
              <iv-field [invalid]="show()">
                <label ivLabel for="forgot-password-01-email">Email</label>
                <input ivInput id="forgot-password-01-email" type="email" autocomplete="email" placeholder="m@example.com" formControlName="email" [attr.aria-invalid]="show() || null" [attr.aria-describedby]="show() ? 'forgot-password-01-email-error' : null" />
                <iv-field-error id="forgot-password-01-email-error" [message]="show() ? 'Enter a valid email.' : ''" />
              </iv-field>
              <iv-field>
                <button ivButton type="submit" [disabled]="pending()">{{ pending() ? 'Sending…' : 'Send reset link' }}</button>
                <p ivFieldDescription class="text-center"><a routerLink=".">Back to sign in</a></p>
              </iv-field>
            </iv-field-group>
          </form>
        </iv-card-content>
      }
    </iv-card>
  `,
})
export class ForgotPasswordForm {
  readonly pending = input(false)
  readonly error = input<string | null>(null)
  readonly sentTo = input<string | null>(null)
  readonly submitted = output<string>()
  readonly reset = output<void>()

  protected readonly form = inject(NonNullableFormBuilder).group({ email: ['', [Validators.required, Validators.email]] })
  private readonly tried = signal(false)
  private readonly sentTitle = viewChild('sentTitle', { read: ElementRef })

  constructor() {
    // The form the person was in is gone: move focus to what replaced it.
    effect(() => this.sentTitle()?.nativeElement.focus())
  }

  protected show(): boolean {
    const email = this.form.controls.email
    return email.invalid && (email.touched || this.tried())
  }

  protected submit(): void {
    this.tried.set(true)
    this.form.markAllAsTouched()
    if (this.form.valid && !this.pending()) this.submitted.emit(this.form.getRawValue().email)
  }
}

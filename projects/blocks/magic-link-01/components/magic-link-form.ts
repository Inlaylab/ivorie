import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input, output, signal, viewChild } from '@angular/core'
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { IV_ALERT_IMPORTS } from '@inlaylab/ivorie/alert'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'

/** Email sign-in link. Your app handles `submitted` and `resend`, and sets `sentTo` once the mail is on its way. */
@Component({
  selector: 'app-magic-link-01-form',
  imports: [ReactiveFormsModule, IV_ALERT_IMPORTS, IvButton, IV_CARD_IMPORTS, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-6' },
  template: `
    <iv-card>
      @if (sentTo(); as email) {
        <iv-card-header>
          <iv-card-title #sentTitle tabindex="-1" class="outline-none">Check your email</iv-card-title>
          <iv-card-description>We sent a sign-in link to {{ email }}. It works once and expires in 15 minutes.</iv-card-description>
        </iv-card-header>
        <iv-card-content class="flex flex-col gap-2">
          <button ivButton type="button" [disabled]="pending()" (click)="again(email)">Send it again</button>
          <button ivButton variant="ghost" type="button" (click)="reset.emit()">Use a different email</button>
          <p ivFieldDescription class="text-center" aria-live="polite">{{ resent() ? 'Sent again.' : '' }}</p>
        </iv-card-content>
      } @else {
        <iv-card-header>
          <iv-card-title>Sign in</iv-card-title>
          <iv-card-description>No password. We email you a link that signs you in.</iv-card-description>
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
                <label ivLabel for="magic-link-01-email">Email</label>
                <input ivInput id="magic-link-01-email" type="email" autocomplete="email" placeholder="m@example.com" formControlName="email" [attr.aria-invalid]="show() || null" [attr.aria-describedby]="show() ? 'magic-link-01-email-error' : null" />
                <iv-field-error id="magic-link-01-email-error" [message]="show() ? 'Enter a valid email.' : ''" />
              </iv-field>
              <iv-field>
                <button ivButton type="submit" [disabled]="pending()">{{ pending() ? 'Sending…' : 'Email me a link' }}</button>
              </iv-field>
            </iv-field-group>
          </form>
        </iv-card-content>
      }
    </iv-card>
  `,
})
export class MagicLinkForm {
  readonly pending = input(false)
  readonly error = input<string | null>(null)
  readonly sentTo = input<string | null>(null)
  readonly submitted = output<string>()
  readonly resend = output<string>()
  readonly reset = output<void>()

  protected readonly form = inject(NonNullableFormBuilder).group({ email: ['', [Validators.required, Validators.email]] })
  protected readonly resent = signal(false)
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
    this.resent.set(false)
    if (this.form.valid && !this.pending()) this.submitted.emit(this.form.getRawValue().email)
  }

  protected again(email: string): void {
    this.resend.emit(email)
    this.resent.set(true)
  }
}

import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, FormRoot, email, form, required } from '@angular/forms/signals'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'

/** One email field. The sent message stays in a live region, so it is read out. */
@Component({
  selector: 'app-footer-02-subscribe',
  imports: [FormField, FormRoot, IvButton, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <p role="status" class="text-sm">{{ sent() ? 'Done. Release notes will go to ' + sent() + '.' : '' }}</p>
    @if (!sent()) {
      <form [formRoot]="f">
        <iv-field [invalid]="!!error()">
          <label ivLabel for="footer-02-email">Email</label>
          <div class="flex flex-wrap gap-2">
            <input ivInput id="footer-02-email" class="min-h-11 min-w-0 flex-1 basis-48" type="email" autocomplete="email" [formField]="f.email" [attr.aria-invalid]="!!error() || null" [attr.aria-describedby]="error() ? 'footer-02-email-error' : null" />
            <button ivButton type="submit" class="min-h-11" [disabled]="f().submitting()">Subscribe</button>
          </div>
          <iv-field-error id="footer-02-email-error" [message]="error()" />
        </iv-field>
      </form>
    }
  `,
})
export class SubscribeForm {
  protected readonly sent = signal('')
  private readonly model = signal({ email: '' })
  protected readonly f = form(
    this.model,
    (p) => {
      required(p.email, { message: 'Enter your email.' })
      email(p.email, { message: 'Enter a valid email.' })
    },
    {
      submission: {
        // Call your mailing list API here.
        action: async () => this.sent.set(this.model().email),
        onInvalid: (f) => f().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  )

  protected error(): string {
    return this.f.email().touched() ? (this.f.email().errors()[0]?.message ?? '') : ''
  }
}

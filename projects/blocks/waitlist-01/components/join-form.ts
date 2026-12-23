import { ChangeDetectionStrategy, Component, ElementRef, effect, signal, viewChild } from '@angular/core'
import { FormField, FormRoot, email, form, required } from '@angular/forms/signals'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvCopyButton } from '@inlaylab/ivorie/copy-button'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select'
import { inviteUrl, perWeek, uses, waiting } from '../data'

/** Email and use, then the place in line. */
@Component({
  selector: 'app-waitlist-01-form',
  imports: [FormField, FormRoot, IvButton, IvCopyButton, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS, IV_NATIVE_SELECT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @if (sent()) {
      <div class="flex flex-col items-start gap-3 rounded-xl border p-6">
        <h2 #sentTitle tabindex="-1" class="font-heading text-lg font-semibold outline-none">You are number {{ place.toLocaleString('en-US') }}</h2>
        <p class="text-muted-foreground text-sm">We email {{ sent() }} when your invite is ready, in about {{ weeks }} weeks.</p>
        <button ivCopyButton variant="outline" size="sm" class="min-h-11" label="Copy invite link" copiedLabel="Invite link copied" [value]="inviteUrl">Copy invite link</button>
      </div>
    } @else {
      <form [formRoot]="f">
        <iv-field-group>
          <iv-field [invalid]="!!error(f.email)">
            <label ivLabel for="waitlist-01-email">Work email</label>
            <input ivInput id="waitlist-01-email" class="min-h-11" type="email" autocomplete="email" [formField]="f.email" [attr.aria-invalid]="!!error(f.email) || null" [attr.aria-describedby]="error(f.email) ? 'waitlist-01-email-error' : null" />
            <iv-field-error id="waitlist-01-email-error" [message]="error(f.email)" />
          </iv-field>
          <iv-field [invalid]="!!error(f.use)">
            <label ivLabel for="waitlist-01-use">First job for the agent</label>
            <iv-native-select class="w-full">
              <select ivNativeSelect id="waitlist-01-use" class="min-h-11 w-full" [formField]="f.use" [attr.aria-invalid]="!!error(f.use) || null" [attr.aria-describedby]="error(f.use) ? 'waitlist-01-use-error' : null">
                <option ivNativeSelectOption value="" disabled>Choose one</option>
                @for (u of uses; track u.value) {
                  <option ivNativeSelectOption [value]="u.value">{{ u.label }}</option>
                }
              </select>
            </iv-native-select>
            <iv-field-error id="waitlist-01-use-error" [message]="error(f.use)" />
          </iv-field>
          <button ivButton type="submit" class="min-h-11" [disabled]="f().submitting()">{{ f().submitting() ? 'Joining…' : 'Join the waitlist' }}</button>
        </iv-field-group>
      </form>
    }
  `,
})
export class JoinForm {
  protected readonly uses = uses
  protected readonly inviteUrl = inviteUrl
  // Take the place from your API response. This stub is the next one in line.
  protected readonly place = waiting + 1
  protected readonly weeks = Math.ceil(this.place / perWeek)
  protected readonly sent = signal('')
  private readonly model = signal({ email: '', use: '' })
  protected readonly f = form(
    this.model,
    (p) => {
      required(p.email, { message: 'Enter your email.' })
      email(p.email, { message: 'Enter a valid email.' })
      required(p.use, { message: 'Choose a first job.' })
    },
    {
      submission: {
        // Call your API here.
        action: async () => this.sent.set(this.model().email),
        onInvalid: (f) => f().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  )

  private readonly sentTitle = viewChild<ElementRef<HTMLElement>>('sentTitle')

  constructor() {
    effect(() => this.sentTitle()?.nativeElement.focus())
  }

  protected error(field: () => { touched(): boolean; errors(): readonly { message?: string }[] }): string {
    return field().touched() ? (field().errors()[0]?.message ?? '') : ''
  }
}

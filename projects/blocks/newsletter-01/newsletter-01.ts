import { ChangeDetectionStrategy, Component, ElementRef, effect, signal, viewChild } from '@angular/core'
import { FormField, email, form, required } from '@angular/forms/signals'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'

export const meta = {
  title: 'Newsletter 01',
  description: 'An email sign-up with validation and a sent state.',
  category: 'newsletter',
  tags: ['marketing', 'email', 'form'],
}

/** The sign-up. Call your mailing list in `send`. */
@Component({
  selector: 'app-newsletter-01',
  imports: [FormField, IvButton, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-12 md:py-16' },
  template: `
    <div class="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 md:px-6 @3xl:grid-cols-2 @3xl:gap-12">
      <header class="flex flex-col gap-2">
        <h2 class="cn-font-heading text-2xl font-semibold tracking-tight @2xl:text-3xl">The Acme changelog, by email</h2>
        <p class="text-muted-foreground max-w-prose">One message on the first Tuesday of the month: what shipped, what broke and what is next.</p>
      </header>
      @if (sentTo(); as address) {
        <div class="flex flex-col items-start gap-3">
          <h3 #sent tabindex="-1" class="text-lg font-medium outline-none">Check your email</h3>
          <p class="text-muted-foreground text-sm break-all">We sent a confirmation link to {{ address }}. You are on the list once you open it.</p>
          <button ivButton variant="outline" class="min-h-11" (click)="again()">Use a different email</button>
        </div>
      } @else {
        <form class="flex flex-col gap-2" novalidate (submit)="send($event)">
          <iv-field [invalid]="invalid()">
            <label ivLabel for="newsletter-01-email">Email</label>
            <div class="flex flex-col gap-2 @md:flex-row">
              <input ivInput id="newsletter-01-email" type="email" autocomplete="email" placeholder="you@example.com" class="h-11 @md:flex-1" [formField]="fields.email" [attr.aria-invalid]="invalid() || null" [attr.aria-describedby]="invalid() ? 'newsletter-01-error' : null" />
              <button ivButton type="submit" class="min-h-11">Subscribe</button>
            </div>
            <iv-field-error id="newsletter-01-error" [message]="invalid() ? (fields.email().errors()[0].message ?? '') : ''" />
          </iv-field>
          <p class="text-muted-foreground text-sm">Unsubscribe from any message. We do not share your address.</p>
        </form>
      }
    </div>
  `,
})
export class Newsletter01 {
  private readonly model = signal({ email: '' })
  protected readonly fields = form(this.model, (path) => {
    required(path.email, { message: 'Enter your email.' })
    email(path.email, { message: 'Enter a valid email, such as you@example.com.' })
  })
  protected readonly sentTo = signal<string | null>(null)
  private readonly sent = viewChild<ElementRef<HTMLElement>>('sent')

  constructor() {
    // The form the person was in is gone: move focus to what replaced it.
    effect(() => this.sent()?.nativeElement.focus())
  }

  protected invalid(): boolean {
    const field = this.fields.email()
    return field.touched() && field.invalid()
  }

  protected send(event: Event): void {
    event.preventDefault()
    this.fields.email().markAsTouched()
    if (this.fields().invalid()) return
    // Add the address to your mailing list here.
    this.sentTo.set(this.model().email)
  }

  protected again(): void {
    this.fields().reset({ email: '' })
    this.sentTo.set(null)
  }
}

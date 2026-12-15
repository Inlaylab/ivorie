import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, effect, inject, signal, viewChild } from '@angular/core'
import { FormField, FormRoot, email, form, minLength, required } from '@angular/forms/signals'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select'

export interface Message {
  name: string
  email: string
  topic: string
  message: string
}

const EMPTY: Message = { name: '', email: '', topic: 'Question', message: '' }

/** The message form and its sent state. */
@Component({
  selector: 'app-contact-01-form',
  imports: [FormField, FormRoot, IvButton, IV_CARD_IMPORTS, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS, IV_NATIVE_SELECT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <iv-card>
      @if (sent(); as m) {
        <iv-card-header>
          <h2 #sentTitle tabindex="-1" class="font-heading text-lg font-semibold outline-none">Message sent</h2>
          <p class="text-muted-foreground text-sm">Thanks, {{ m.name }}. We reply to {{ m.email }} within one working day.</p>
        </iv-card-header>
        <iv-card-content>
          <button ivButton variant="outline" class="min-h-11" (click)="again()">Send another message</button>
        </iv-card-content>
      } @else {
        <iv-card-content>
          <form [formRoot]="f">
            <iv-field-group>
              <iv-field [invalid]="!!error(f.name)">
                <label ivLabel for="contact-01-name">Name</label>
                <input ivInput id="contact-01-name" class="min-h-11" autocomplete="name" [formField]="f.name" [attr.aria-invalid]="!!error(f.name) || null" [attr.aria-describedby]="error(f.name) ? 'contact-01-name-error' : null" />
                <iv-field-error id="contact-01-name-error" [message]="error(f.name)" />
              </iv-field>
              <iv-field [invalid]="!!error(f.email)">
                <label ivLabel for="contact-01-email">Work email</label>
                <input ivInput id="contact-01-email" class="min-h-11" type="email" autocomplete="email" [formField]="f.email" [attr.aria-invalid]="!!error(f.email) || null" [attr.aria-describedby]="error(f.email) ? 'contact-01-email-error' : null" />
                <iv-field-error id="contact-01-email-error" [message]="error(f.email)" />
              </iv-field>
              <iv-field>
                <label ivLabel for="contact-01-topic">Topic</label>
                <iv-native-select class="w-full">
                  <select ivNativeSelect id="contact-01-topic" class="min-h-11 w-full" [formField]="f.topic">
                    @for (t of topics; track t) {
                      <option ivNativeSelectOption [value]="t">{{ t }}</option>
                    }
                  </select>
                </iv-native-select>
              </iv-field>
              <iv-field [invalid]="!!error(f.message)">
                <label ivLabel for="contact-01-message">Message</label>
                <textarea ivTextarea id="contact-01-message" rows="5" [formField]="f.message" [attr.aria-invalid]="!!error(f.message) || null" [attr.aria-describedby]="error(f.message) ? 'contact-01-message-error' : null"></textarea>
                <iv-field-error id="contact-01-message-error" [message]="error(f.message)" />
              </iv-field>
              <button ivButton type="submit" class="min-h-11" [disabled]="f().submitting()">{{ f().submitting() ? 'Sending…' : 'Send message' }}</button>
            </iv-field-group>
          </form>
        </iv-card-content>
      }
    </iv-card>
  `,
})
export class ContactForm {
  protected readonly topics = ['Question', 'Billing', 'Something is broken']
  protected readonly sent = signal<Message | null>(null)
  private readonly model = signal<Message>({ ...EMPTY })
  protected readonly f = form(
    this.model,
    (p) => {
      required(p.name, { message: 'Enter your name.' })
      required(p.email, { message: 'Enter your email.' })
      email(p.email, { message: 'Enter a valid email.' })
      required(p.message, { message: 'Write a message.' })
      minLength(p.message, 20, { message: 'Write at least 20 characters.' })
    },
    {
      submission: {
        // Call your API here. Return a validation error to keep the form and show it.
        action: async () => this.sent.set(this.model()),
        onInvalid: (f) => f().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  )

  private readonly injector = inject(Injector)
  private readonly sentTitle = viewChild<ElementRef<HTMLElement>>('sentTitle')

  constructor() {
    // The form the person was in is gone: move focus to what replaced it.
    effect(() => this.sentTitle()?.nativeElement.focus())
  }

  protected error(field: () => { touched(): boolean; errors(): readonly { message?: string }[] }): string {
    return field().touched() ? (field().errors()[0]?.message ?? '') : ''
  }

  protected again(): void {
    this.f().reset({ ...EMPTY })
    this.sent.set(null)
    afterNextRender(() => this.f.name().focusBoundControl(), { injector: this.injector })
  }
}

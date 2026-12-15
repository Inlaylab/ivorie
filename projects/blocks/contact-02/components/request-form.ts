import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, output, signal, viewChild } from '@angular/core'
import { FormField, FormRoot, email, form, minLength, required } from '@angular/forms/signals'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvCheckbox } from '@inlaylab/ivorie/checkbox'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select'
import { teamSizes, topics, type Topic } from '../data'

export interface ContactRequest {
  topic: Topic
  name: string
  email: string
  seats: string
  project: string
  message: string
  consent: boolean
}

const empty = (): ContactRequest => ({ topic: 'sales', name: '', email: '', seats: teamSizes[0], project: '', message: '', consent: false })

/** One form for three kinds of request. The topic decides which fields show. */
@Component({
  selector: 'app-contact-02-form',
  imports: [FormField, FormRoot, IvButton, IvCheckbox, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS, IV_NATIVE_SELECT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block' },
  template: `
    @if (sent(); as r) {
      <div class="flex flex-col items-start gap-3 rounded-xl border p-6">
        <h2 #sentTitle tabindex="-1" class="font-heading text-lg font-semibold outline-none">Request sent</h2>
        <p class="text-muted-foreground text-sm">A copy is on its way to {{ r.email }}.</p>
        <button ivButton variant="outline" class="min-h-11" (click)="again()">Send another request</button>
      </div>
    } @else {
      <form [formRoot]="f">
        <iv-field-group>
          <fieldset ivFieldSet>
            <legend ivFieldLegend variant="label">What do you need?</legend>
            <div class="grid grid-cols-1 gap-2 @lg:grid-cols-3">
              @for (t of topics; track t.value) {
                <label class="has-checked:border-primary has-checked:bg-muted flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm">
                  <input type="radio" class="accent-primary mt-0.5 size-4" [value]="t.value" [formField]="f.topic" />
                  <span><span class="block font-medium">{{ t.label }}</span><span class="text-muted-foreground block">{{ t.note }}</span></span>
                </label>
              }
            </div>
          </fieldset>
          <div class="grid grid-cols-1 gap-4 @lg:grid-cols-2">
            <iv-field [invalid]="!!error(f.name)">
              <label ivLabel for="contact-02-name">Name</label>
              <input ivInput id="contact-02-name" class="min-h-11" autocomplete="name" [formField]="f.name" [attr.aria-invalid]="!!error(f.name) || null" [attr.aria-describedby]="error(f.name) ? 'contact-02-name-error' : null" />
              <iv-field-error id="contact-02-name-error" [message]="error(f.name)" />
            </iv-field>
            <iv-field [invalid]="!!error(f.email)">
              <label ivLabel for="contact-02-email">Work email</label>
              <input ivInput id="contact-02-email" class="min-h-11" type="email" autocomplete="email" [formField]="f.email" [attr.aria-invalid]="!!error(f.email) || null" [attr.aria-describedby]="error(f.email) ? 'contact-02-email-error' : null" />
              <iv-field-error id="contact-02-email-error" [message]="error(f.email)" />
            </iv-field>
          </div>
          @if (topic() === 'sales') {
            <iv-field>
              <label ivLabel for="contact-02-seats">People who deploy</label>
              <iv-native-select class="w-full">
                <select ivNativeSelect id="contact-02-seats" class="min-h-11 w-full" [formField]="f.seats">
                  @for (s of teamSizes; track s) {
                    <option ivNativeSelectOption [value]="s">{{ s }}</option>
                  }
                </select>
              </iv-native-select>
            </iv-field>
          }
          @if (topic() === 'support') {
            <iv-field [invalid]="!!error(f.project)">
              <label ivLabel for="contact-02-project">Project name</label>
              <input ivInput id="contact-02-project" class="min-h-11" [formField]="f.project" [attr.aria-invalid]="!!error(f.project) || null" [attr.aria-describedby]="error(f.project) ? 'contact-02-project-error' : null" />
              <iv-field-error id="contact-02-project-error" [message]="error(f.project)" />
            </iv-field>
          }
          <iv-field [invalid]="!!error(f.message)">
            <label ivLabel for="contact-02-message">Details</label>
            <textarea ivTextarea id="contact-02-message" rows="5" [formField]="f.message" [attr.aria-invalid]="!!error(f.message) || null" [attr.aria-describedby]="error(f.message) ? 'contact-02-message-error' : null"></textarea>
            <iv-field-error id="contact-02-message-error" [message]="error(f.message)" />
          </iv-field>
          <iv-field [invalid]="!!error(f.consent)">
            <div class="flex items-start gap-3">
              <iv-checkbox id="contact-02-consent" [formField]="f.consent" />
              <label ivLabel for="contact-02-consent" class="leading-snug">Acme may email me about this request.</label>
            </div>
            <iv-field-error [message]="error(f.consent)" />
          </iv-field>
          <button ivButton type="submit" class="min-h-11 self-start" [disabled]="f().submitting()">{{ f().submitting() ? 'Sending…' : 'Send request' }}</button>
        </iv-field-group>
      </form>
    }
  `,
})
export class RequestForm {
  /** The chosen topic, so the page can show its reply time. */
  readonly topicChange = output<Topic>()
  readonly submitted = output<ContactRequest>()

  protected readonly topics = topics
  protected readonly teamSizes = teamSizes
  protected readonly topic = computed(() => this.data().topic)
  protected readonly sent = signal<ContactRequest | null>(null)
  private readonly data = signal(empty())
  protected readonly f = form(
    this.data,
    (p) => {
      required(p.name, { message: 'Enter your name.' })
      required(p.email, { message: 'Enter your email.' })
      email(p.email, { message: 'Enter a valid email.' })
      required(p.project, { message: 'Enter the project name.', when: ({ valueOf }) => valueOf(p.topic) === 'support' })
      required(p.message, { message: 'Tell us what you need.' })
      minLength(p.message, 20, { message: 'Write at least 20 characters.' })
      required(p.consent, { message: 'Allow us to reply by email.' })
    },
    {
      submission: {
        // Call your API here.
        action: async () => {
          this.sent.set(this.data())
          this.submitted.emit(this.data())
        },
        onInvalid: (f) => f().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  )

  private readonly sentTitle = viewChild<ElementRef<HTMLElement>>('sentTitle')

  constructor() {
    effect(() => this.topicChange.emit(this.topic()))
    effect(() => this.sentTitle()?.nativeElement.focus())
  }

  protected error(field: () => { touched(): boolean; errors(): readonly { message?: string }[] }): string {
    return field().touched() ? (field().errors()[0]?.message ?? '') : ''
  }

  protected again(): void {
    this.f().reset(empty())
    this.sent.set(null)
  }
}

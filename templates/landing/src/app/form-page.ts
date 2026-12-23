import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field';
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input';
import { SiteApi } from './site';

const COPY = {
  waitlist: {
    title: 'Join the waitlist',
    intro: 'We invite a few teams each week. We write to you once, when your place is ready.',
    action: 'Join the waitlist',
    done: 'You are on the list. We will email you when your place is ready.',
  },
  contact: {
    title: 'Contact us',
    intro: 'Ask about your project, a bill or a bug. We answer within two working days.',
    action: 'Send the message',
    done: 'Your message was sent. We answer within two working days.',
  },
};

/** The contact form and the waitlist: the waitlist asks for the email only. */
@Component({
  selector: 'app-form-page',
  imports: [ReactiveFormsModule, IvButton, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mx-auto block max-w-md px-4 py-12' },
  template: `
    <h1 class="font-heading text-4xl font-semibold">{{ copy().title }}</h1>
    <p class="text-muted-foreground mt-3">{{ copy().intro }}</p>
    @if (state() === 'done') {
      <p role="status" class="bg-card mt-8 rounded-xl border p-4">{{ copy().done }}</p>
    } @else {
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="mt-8">
        <iv-field-group>
          @if (contact()) {
            <iv-field [invalid]="show('name')">
              <label ivLabel for="name">Name</label>
              <input ivInput id="name" autocomplete="name" formControlName="name" [attr.aria-invalid]="show('name') || null" [attr.aria-describedby]="show('name') ? 'name-error' : null" />
              <iv-field-error id="name-error" [message]="show('name') ? 'Enter your name.' : ''" />
            </iv-field>
          }
          <iv-field [invalid]="show('email')">
            <label ivLabel for="email">Email</label>
            <input ivInput id="email" type="email" autocomplete="email" formControlName="email" [attr.aria-invalid]="show('email') || null" [attr.aria-describedby]="show('email') ? 'email-error' : null" />
            <iv-field-error id="email-error" [message]="show('email') ? 'Enter a valid email.' : ''" />
          </iv-field>
          @if (contact()) {
            <iv-field [invalid]="show('message')">
              <label ivLabel for="message">Message</label>
              <textarea ivTextarea id="message" rows="5" formControlName="message" [attr.aria-invalid]="show('message') || null" [attr.aria-describedby]="show('message') ? 'message-error' : null"></textarea>
              <iv-field-error id="message-error" [message]="show('message') ? 'Write your message.' : ''" />
            </iv-field>
          }
          @if (state() === 'failed') {
            <p role="alert" class="text-destructive text-sm">It did not send. Check your connection and try again.</p>
          }
          <button ivButton type="submit" class="min-h-11" [disabled]="state() === 'sending'">{{ state() === 'sending' ? 'Sending…' : copy().action }}</button>
        </iv-field-group>
      </form>
    }
  `,
})
export default class FormPage {
  readonly kind = input.required<keyof typeof COPY>();

  private readonly api = inject(SiteApi);
  protected readonly copy = computed(() => COPY[this.kind()]);
  protected readonly contact = computed(() => this.kind() === 'contact');
  protected readonly state = signal<'idle' | 'sending' | 'done' | 'failed'>('idle');
  private readonly tried = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    message: ['', Validators.required],
  });

  /** Errors show once a field was left, or after a submit. */
  protected show(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.tried());
  }

  protected async submit(): Promise<void> {
    this.tried.set(true);
    const { name, email, message } = this.form.controls;
    const asked = this.contact() ? [name, email, message] : [email];
    if (asked.some((control) => control.invalid) || this.state() === 'sending') return;
    this.state.set('sending');
    try {
      await (this.contact() ? this.api.sendMessage(this.form.getRawValue()) : this.api.joinWaitlist(email.value));
      this.state.set('done');
    } catch {
      this.state.set('failed');
    }
  }
}

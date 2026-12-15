import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field';
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input';
import { DashboardApi } from './api';

const COPY = {
  'sign-in': { title: 'Sign in to Acme', action: 'Sign in', other: 'New here?', link: 'Create an account', to: '/sign-up' },
  'sign-up': { title: 'Create your account', action: 'Create account', other: 'Already have an account?', link: 'Sign in', to: '/sign-in' },
  'forgot-password': { title: 'Reset your password', action: 'Email me a link', other: 'Remembered it?', link: 'Sign in', to: '/sign-in' },
};

/** Sign-in, sign-up and the password reset: one form that shows the fields each needs. */
@Component({
  selector: 'app-auth-page',
  imports: [ReactiveFormsModule, RouterLink, IvButton, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="mx-auto flex min-h-svh w-full max-w-sm flex-col justify-center gap-6 p-4">
      <h1 class="cn-font-heading text-2xl font-semibold">{{ copy().title }}</h1>
      @if (sent()) {
        <p role="status" class="rounded-lg border p-4 text-sm">If {{ form.controls.email.value }} has an account, a link to reset its password is on the way.</p>
      } @else {
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <iv-field-group>
            @if (kind() === 'sign-up') {
              <iv-field [invalid]="show('name')">
                <label ivLabel for="name">Name</label>
                <input ivInput id="name" class="pointer-coarse:h-11" autocomplete="name" formControlName="name" [attr.aria-invalid]="show('name') || null" [attr.aria-describedby]="show('name') ? 'name-error' : null" />
                <iv-field-error id="name-error" [message]="show('name') ? 'Enter your name.' : ''" />
              </iv-field>
            }
            <iv-field [invalid]="show('email')">
              <label ivLabel for="email">Email</label>
              <input ivInput id="email" type="email" class="pointer-coarse:h-11" autocomplete="email" formControlName="email" [attr.aria-invalid]="show('email') || null" [attr.aria-describedby]="show('email') ? 'email-error' : null" />
              <iv-field-error id="email-error" [message]="show('email') ? 'Enter a valid email.' : ''" />
            </iv-field>
            @if (kind() !== 'forgot-password') {
              <iv-field [invalid]="show('password')">
                <label ivLabel for="password">Password</label>
                <input ivInput id="password" type="password" class="pointer-coarse:h-11" [attr.autocomplete]="kind() === 'sign-in' ? 'current-password' : 'new-password'" formControlName="password" [attr.aria-invalid]="show('password') || null" [attr.aria-describedby]="show('password') ? 'password-error' : null" />
                <iv-field-error id="password-error" [message]="show('password') ? 'Enter at least 8 characters.' : ''" />
              </iv-field>
            }
            @if (error()) {
              <p role="alert" class="text-destructive text-sm">{{ error() }}</p>
            }
            <button ivButton type="submit" class="min-h-11" [disabled]="sending()">{{ copy().action }}</button>
          </iv-field-group>
        </form>
      }
      <div class="text-muted-foreground text-sm">
        <p>{{ copy().other }} <a [routerLink]="copy().to" class="text-foreground inline-flex min-h-11 items-center underline underline-offset-4">{{ copy().link }}</a></p>
        @if (kind() === 'sign-in') {
          <p><a routerLink="/forgot-password" class="text-foreground inline-flex min-h-11 items-center underline underline-offset-4">Forgot your password?</a></p>
        }
      </div>
    </main>
  `,
})
export default class AuthPage {
  readonly kind = input.required<keyof typeof COPY>();

  private readonly api = inject(DashboardApi);
  private readonly router = inject(Router);
  private readonly tried = signal(false);

  protected readonly copy = computed(() => COPY[this.kind()]);
  protected readonly error = signal('');
  protected readonly sending = signal(false);
  protected readonly sent = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  /** Errors show once a field was left, or after a submit. */
  protected show(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.tried());
  }

  protected async submit(): Promise<void> {
    this.tried.set(true);
    const kind = this.kind();
    const { name, email, password } = this.form.controls;
    const asked = { 'sign-in': [email, password], 'sign-up': [name, email, password], 'forgot-password': [email] }[kind];
    if (asked.some((control) => control.invalid) || this.sending()) return;
    this.sending.set(true);
    this.error.set('');
    try {
      const problem =
        kind === 'sign-in'
          ? await this.api.signIn(email.value, password.value)
          : kind === 'sign-up'
            ? await this.api.signUp(name.value, email.value, password.value)
            : await this.api.resetPassword(email.value);
      if (problem) this.error.set(problem);
      else if (kind === 'forgot-password') this.sent.set(true);
      else await this.router.navigateByUrl('/');
    } catch {
      this.error.set('That did not work. Check your connection and try again.');
    } finally {
      this.sending.set(false);
    }
  }
}

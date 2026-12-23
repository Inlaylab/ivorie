import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field';
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input';
import { IvThemeSwitcher } from '@inlaylab/ivorie/theme-switcher';
import { IvToastService } from '@inlaylab/ivorie/toast';
import { DashboardApi } from '../api';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, IvButton, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS, IvThemeSwitcher],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-10' },
  template: `
    <section aria-labelledby="you">
      <h2 id="you" class="font-medium">Your profile</h2>
      <form [formGroup]="form" (ngSubmit)="save()" novalidate class="mt-4 max-w-md">
        <iv-field-group>
          <iv-field [invalid]="show('name')">
            <label ivLabel for="name">Name</label>
            <input ivInput id="name" class="pointer-coarse:h-11" autocomplete="name" formControlName="name" [attr.aria-invalid]="show('name') || null" [attr.aria-describedby]="show('name') ? 'name-error' : null" />
            <iv-field-error id="name-error" [message]="show('name') ? 'Enter your name.' : ''" />
          </iv-field>
          <iv-field [invalid]="show('email')">
            <label ivLabel for="email">Email</label>
            <input ivInput id="email" type="email" class="pointer-coarse:h-11" autocomplete="email" formControlName="email" [attr.aria-invalid]="show('email') || null" [attr.aria-describedby]="show('email') ? 'email-error' : null" />
            <iv-field-error id="email-error" [message]="show('email') ? 'Enter a valid email.' : ''" />
          </iv-field>
          <button ivButton type="submit" class="self-start pointer-coarse:h-11">Save the profile</button>
        </iv-field-group>
      </form>
    </section>
    <section aria-labelledby="look">
      <h2 id="look" class="font-medium">Color mode</h2>
      <iv-theme-switcher class="mt-4" />
    </section>
  `,
})
export default class Profile {
  private readonly api = inject(DashboardApi);
  private readonly toast = inject(IvToastService);
  private readonly user = this.api.user();

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: [this.user.name, Validators.required],
    email: [this.user.email, [Validators.required, Validators.email]],
  });

  /** Errors show once a field was left, or after a save. */
  protected show(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  protected save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.api.saveProfile(this.form.getRawValue());
    this.toast.show('Profile saved', 'success');
  }
}

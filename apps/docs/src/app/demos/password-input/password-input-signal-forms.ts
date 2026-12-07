import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, minLength, required } from '@angular/forms/signals';
import { IV_PASSWORD_INPUT_IMPORTS } from '@inlaylab/ivorie/password-input';

@Component({
  selector: 'demo-password-input-signal-forms',
  imports: [IV_PASSWORD_INPUT_IMPORTS, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-sm flex-col gap-2">
      <label for="sf-password" class="text-sm font-medium">Password</label>
      <iv-password-input id="sf-password" [formField]="f.password" />
      <p class="text-muted-foreground text-sm">{{ f.password().valid() ? 'Looks good' : 'At least 8 characters' }}</p>
    </div>
  `,
})
export default class PasswordInputSignalFormsDemo {
  protected readonly model = signal({ password: '' });
  protected readonly f = form(this.model, (p) => {
    required(p.password);
    minLength(p.password, 8);
  });
}

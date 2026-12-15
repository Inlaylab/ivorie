import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IV_PASSWORD_INPUT_IMPORTS, IvPasswordRule } from '@inlaylab/ivorie/password-input';

@Component({
  selector: 'demo-password-input-rules',
  imports: [IV_PASSWORD_INPUT_IMPORTS, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-sm flex-col gap-2">
      <label for="new-password" class="text-sm font-medium">New password</label>
      <iv-password-input id="new-password" autocomplete="new-password" [rules]="rules" [(ngModel)]="password" />
    </div>
  `,
})
export default class PasswordInputRulesDemo {
  protected readonly password = signal('');
  protected readonly rules: IvPasswordRule[] = [
    { label: 'At least 12 characters', test: (v) => v.length >= 12 },
    { label: 'One number', test: (v) => /\d/.test(v) },
    { label: 'One capital letter', test: (v) => /[A-Z]/.test(v) },
    { label: 'One symbol', test: (v) => /[^A-Za-z0-9]/.test(v) },
  ];
}

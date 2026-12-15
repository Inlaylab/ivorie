import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IV_PASSWORD_INPUT_IMPORTS } from '@inlaylab/ivorie/password-input';

@Component({
  selector: 'demo-password-input',
  imports: [IV_PASSWORD_INPUT_IMPORTS, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-sm flex-col gap-2">
      <label for="password" class="text-sm font-medium">Password</label>
      <iv-password-input id="password" [(ngModel)]="password" />
    </div>
  `,
})
export default class PasswordInputDemo {
  protected readonly password = signal('');
}

import { ChangeDetectionStrategy, Component, computed, output, signal } from '@angular/core'
import { AlertDialogCloseEvent, IV_ALERT_DIALOG_IMPORTS } from '@inlaylab/ivorie/alert-dialog'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IV_PASSWORD_INPUT_IMPORTS, IvPasswordRule } from '@inlaylab/ivorie/password-input'
import { IvSwitch } from '@inlaylab/ivorie/switch'

export interface PasswordChange {
  current: string
  next: string
}

const RULES: IvPasswordRule[] = [
  { label: 'At least 12 characters', test: (v) => v.length >= 12 },
  { label: 'A number', test: (v) => /\d/.test(v) },
  { label: 'An uppercase letter', test: (v) => /[A-Z]/.test(v) },
]

const SESSIONS = [
  { id: 'a', device: 'Laptop, Pune', last: 'This device' },
  { id: 'b', device: 'Phone, Pune', last: 'Active 2 days ago' },
]

/** Password, two-factor, sessions and account deletion. Your app handles the outputs. */
@Component({
  selector: 'app-settings-02-panel',
  imports: [IV_ALERT_DIALOG_IMPORTS, IvButton, IV_CARD_IMPORTS, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS, IV_PASSWORD_INPUT_IMPORTS, IvSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-6' },
  template: `
    <iv-card>
      <iv-card-header>
        <iv-card-title>Password</iv-card-title>
        <iv-card-description>Changing it signs out your other devices.</iv-card-description>
      </iv-card-header>
      <iv-card-content>
        <form (submit)="change($event)" novalidate>
          <iv-field-group>
            <iv-field>
              <label ivLabel for="settings-02-current">Current password</label>
              <input ivInput id="settings-02-current" type="password" autocomplete="current-password" [value]="current()" (input)="current.set($any($event.target).value)" />
            </iv-field>
            <iv-field>
              <label ivLabel for="settings-02-new">New password</label>
              <iv-password-input id="settings-02-new" autocomplete="new-password" [rules]="rules" [value]="next()" (valueChange)="next.set($event)" />
            </iv-field>
            <div class="flex items-center gap-3">
              <button ivButton type="submit" [disabled]="!ready()">Change password</button>
              <p class="text-muted-foreground text-sm" aria-live="polite">{{ status() }}</p>
            </div>
          </iv-field-group>
        </form>
      </iv-card-content>
    </iv-card>

    <iv-card>
      <iv-card-content>
        <iv-field orientation="horizontal">
          <div class="flex-1">
            <label ivLabel for="settings-02-2fa">Two-factor sign in</label>
            <p ivFieldDescription>Ask for a code from your phone at sign in.</p>
          </div>
          <iv-switch id="settings-02-2fa" [checked]="twoFactor()" (checkedChange)="toggle($event)" />
        </iv-field>
      </iv-card-content>
    </iv-card>

    <iv-card>
      <iv-card-header>
        <iv-card-title>Sessions</iv-card-title>
        <iv-card-description>Where you are signed in now.</iv-card-description>
      </iv-card-header>
      <iv-card-content>
        <ul class="flex flex-col divide-y">
          @for (session of sessions(); track session.id) {
            <li class="flex items-center justify-between gap-3 py-3">
              <div>
                <p class="text-sm font-medium">{{ session.device }}</p>
                <p class="text-muted-foreground text-sm">{{ session.last }}</p>
              </div>
              @if (session.last !== 'This device') {
                <button ivButton variant="outline" size="sm" type="button" [attr.aria-label]="'Sign out ' + session.device" (click)="signOut(session.id)">Sign out</button>
              }
            </li>
          }
        </ul>
      </iv-card-content>
    </iv-card>

    <iv-card>
      <iv-card-header>
        <iv-card-title>Delete account</iv-card-title>
        <iv-card-description>Removes your account and everything in it.</iv-card-description>
      </iv-card-header>
      <iv-card-content>
        <button ivButton variant="destructive" type="button" [ivAlertDialogTrigger]="confirm" (closed)="closed($event)">Delete account</button>
      </iv-card-content>
    </iv-card>

    <ng-template #confirm>
      <iv-alert-dialog-header>
        <iv-alert-dialog-title>Delete your account?</iv-alert-dialog-title>
        <iv-alert-dialog-description>Your projects and files are removed. This cannot be undone.</iv-alert-dialog-description>
      </iv-alert-dialog-header>
      <iv-alert-dialog-footer>
        <button ivAlertDialogCancel>Cancel</button>
        <button ivAlertDialogAction variant="destructive">Delete account</button>
      </iv-alert-dialog-footer>
    </ng-template>
  `,
})
export class SecuritySettings {
  readonly passwordChanged = output<PasswordChange>()
  readonly twoFactorChanged = output<boolean>()
  readonly sessionEnded = output<string>()
  readonly accountDeleted = output<void>()

  protected readonly rules = RULES
  protected readonly current = signal('')
  protected readonly next = signal('')
  protected readonly status = signal('')
  protected readonly twoFactor = signal(false)
  protected readonly sessions = signal(SESSIONS)
  protected readonly ready = computed(() => !!this.current() && RULES.every((r) => r.test(this.next())))

  protected change(event: Event): void {
    event.preventDefault()
    if (!this.ready()) return
    this.passwordChanged.emit({ current: this.current(), next: this.next() })
    this.current.set('')
    this.next.set('')
    this.status.set('Password changed.')
  }

  protected toggle(on: boolean): void {
    this.twoFactor.set(on)
    this.twoFactorChanged.emit(on)
  }

  protected signOut(id: string): void {
    this.sessions.update((list) => list.filter((s) => s.id !== id))
    this.sessionEnded.emit(id)
  }

  protected closed(event: AlertDialogCloseEvent): void {
    if (event.reason === 'action') this.accountDeleted.emit()
  }
}

import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field';
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input';
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select';
import { DashboardApi } from '../api';

@Component({
  selector: 'app-team',
  imports: [ReactiveFormsModule, IvButton, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS, IV_NATIVE_SELECT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-10' },
  template: `
    <section aria-labelledby="invite">
      <h2 id="invite" class="font-medium">Invite someone</h2>
      <form class="mt-4 flex max-w-md flex-col gap-3" novalidate (submit)="$event.preventDefault(); invite()">
        <iv-field [invalid]="!!error()">
          <label ivLabel for="invite-email">Email</label>
          <input ivInput id="invite-email" type="email" class="pointer-coarse:h-11" autocomplete="off" [formControl]="email" [attr.aria-invalid]="!!error() || null" [attr.aria-describedby]="error() ? 'invite-error' : null" />
          <iv-field-error id="invite-error" [message]="error()" />
        </iv-field>
        <button ivButton type="submit" class="self-start pointer-coarse:h-11">Send the invite</button>
      </form>
    </section>
    <section aria-labelledby="members">
      <h2 id="members" #members tabindex="-1" class="font-medium outline-none">Members</h2>
      <p role="status" class="text-muted-foreground text-sm">{{ status() }}</p>
      <ul class="mt-4 divide-y rounded-lg border">
        @for (member of api.members(); track member.email) {
          <li class="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
            <span class="min-w-40 flex-1">
              <span class="block font-medium">{{ member.name }}</span>
              <span class="text-muted-foreground block break-all">{{ member.email }}</span>
            </span>
            @if (member.role === 'Owner') {
              <span>Owner</span>
            } @else {
              <iv-native-select>
                <select ivNativeSelect class="pointer-coarse:h-11" [attr.aria-label]="'Role of ' + member.name" (change)="api.setRole(member.email, $any($event.target).value)">
                  @for (role of roles; track role) {
                    <option ivNativeSelectOption [value]="role" [selected]="role === member.role">{{ role }}</option>
                  }
                </select>
              </iv-native-select>
              <button ivButton type="button" variant="outline" class="pointer-coarse:h-11" [attr.aria-label]="(removing() === member.email ? 'Confirm removing ' : 'Remove ') + member.name" (click)="remove(member.email, member.name)">
                {{ removing() === member.email ? 'Confirm' : 'Remove' }}
              </button>
            }
          </li>
        }
      </ul>
    </section>
  `,
})
export default class Team {
  private readonly members = viewChild.required<ElementRef<HTMLElement>>('members');

  protected readonly api = inject(DashboardApi);
  protected readonly roles = ['Admin', 'Member'] as const;
  protected readonly email = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] });
  protected readonly error = signal('');
  protected readonly status = signal('');
  /** The member whose Remove was clicked once. */
  protected readonly removing = signal('');

  protected invite(): void {
    const email = this.email.value;
    if (this.email.invalid) return this.error.set('Enter a valid email.');
    if (this.api.members().some((m) => m.email === email)) return this.error.set('They are already a member.');
    this.api.invite(email);
    this.error.set('');
    this.status.set(`${email} was invited.`);
    this.email.reset();
  }

  protected remove(email: string, name: string): void {
    if (this.removing() !== email) return this.removing.set(email);
    this.api.removeMember(email);
    this.removing.set('');
    this.status.set(`${name} was removed.`);
    // The row with the button is gone.
    this.members().nativeElement.focus();
  }
}

import { ChangeDetectionStrategy, Component, TemplateRef, computed, inject, input, output, signal, viewChild } from '@angular/core'
import { IvBadge } from '@inlaylab/ivorie/badge'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_DIALOG_IMPORTS, IvDialog } from '@inlaylab/ivorie/dialog'
import { IV_DROPDOWN_MENU_IMPORTS } from '@inlaylab/ivorie/dropdown-menu'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IvLabel } from '@inlaylab/ivorie/input'
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select'
import { IV_TABLE_IMPORTS } from '@inlaylab/ivorie/table'
import { IV_TAGS_INPUT_IMPORTS } from '@inlaylab/ivorie/tags-input'
import { Member, roles, seats } from '../data'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Members and invites. Your app passes `members` and handles the outputs. */
@Component({
  selector: 'app-settings-06-panel',
  imports: [IvBadge, IvButton, IV_CARD_IMPORTS, IV_DIALOG_IMPORTS, IV_DROPDOWN_MENU_IMPORTS, IV_FIELD_IMPORTS, IvIcon, IvLabel, IV_NATIVE_SELECT_IMPORTS, IV_TABLE_IMPORTS, IV_TAGS_INPUT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-6' },
  template: `
    <iv-card>
      <iv-card-header>
        <iv-card-title>Invite people</iv-card-title>
        <iv-card-description>{{ members().length }} of {{ seats }} seats used.</iv-card-description>
      </iv-card-header>
      <iv-card-content class="flex flex-col gap-3">
        <iv-field>
          <label ivLabel for="settings-06-emails">Email addresses</label>
          <iv-tags-input id="settings-06-emails" placeholder="Add an email" [max]="free()" [validate]="valid" [value]="emails()" (valueChange)="emails.set($event)" />
        </iv-field>
        <button ivButton type="button" class="self-start" data-invite [disabled]="!emails().length" (click)="invite()">Send invites</button>
      </iv-card-content>
    </iv-card>

    <iv-card>
      <iv-card-content>
        <iv-table>
          <thead ivTableHeader>
            <tr ivTableRow>
              <th ivTableHead>Name</th>
              <th ivTableHead>Role</th>
              <th ivTableHead>Status</th>
              <th ivTableHead><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody ivTableBody>
            @for (member of members(); track member.email) {
              <tr ivTableRow>
                <td ivTableCell>
                  <p class="font-medium">{{ member.name }}</p>
                  <p class="text-muted-foreground text-sm">{{ member.email }}</p>
                </td>
                <td ivTableCell>
                  <iv-native-select>
                    <select ivNativeSelect [attr.aria-label]="'Role for ' + member.name" (change)="roleChanged.emit({ email: member.email, role: $any($event.target).value })">
                      @for (role of roles; track role) {
                        <option ivNativeSelectOption [value]="role" [selected]="role === member.role">{{ role }}</option>
                      }
                    </select>
                  </iv-native-select>
                </td>
                <td ivTableCell><iv-badge [variant]="member.status === 'Active' ? 'secondary' : 'outline'">{{ member.status }}</iv-badge></td>
                <td ivTableCell class="text-right">
                  <iv-dropdown-menu>
                    <button ivButton ivDropdownMenuTrigger variant="ghost" size="icon-sm" type="button" [attr.aria-label]="'Actions for ' + member.name">
                      <svg ivIcon="ellipsis" class="size-4" aria-hidden="true"></svg>
                    </button>
                    <iv-dropdown-menu-content>
                      @if (member.status === 'Invited') {
                        <iv-dropdown-menu-item (select)="resend(member)">Resend invite</iv-dropdown-menu-item>
                      }
                      <iv-dropdown-menu-item variant="destructive" (select)="confirmRemove(member)">Remove</iv-dropdown-menu-item>
                    </iv-dropdown-menu-content>
                  </iv-dropdown-menu>
                </td>
              </tr>
            }
          </tbody>
        </iv-table>
        <p class="text-muted-foreground mt-3 text-sm" aria-live="polite">{{ status() }}</p>
      </iv-card-content>
    </iv-card>

    <ng-template #confirm>
      <iv-dialog-header>
        <iv-dialog-title>Remove {{ leaving()?.name }}?</iv-dialog-title>
        <iv-dialog-description>They lose access to every project at once.</iv-dialog-description>
      </iv-dialog-header>
      <iv-dialog-footer>
        <button ivButton variant="outline" [ivDialogClose]="false">Cancel</button>
        <button ivButton variant="destructive" data-confirm [ivDialogClose]="true">Remove</button>
      </iv-dialog-footer>
    </ng-template>
  `,
})
export class Team {
  readonly members = input.required<Member[]>()
  readonly invited = output<string[]>()
  readonly resent = output<string>()
  readonly roleChanged = output<{ email: string; role: Member['role'] }>()
  readonly removed = output<string>()

  protected readonly roles = roles
  protected readonly seats = seats
  protected readonly emails = signal<string[]>([])
  protected readonly free = computed(() => Math.max(0, seats - this.members().length))
  protected readonly leaving = signal<Member | null>(null)
  protected readonly status = signal('')
  protected readonly valid = (email: string) => EMAIL.test(email) && !this.members().some((m) => m.email === email)

  private readonly dialog = inject(IvDialog)
  private readonly confirm = viewChild.required<TemplateRef<unknown>>('confirm')

  protected invite(): void {
    const emails = this.emails()
    this.invited.emit(emails)
    this.emails.set([])
    this.status.set(`Invited ${emails.join(', ')}.`)
  }

  protected resend(member: Member): void {
    this.resent.emit(member.email)
    this.status.set(`Invite sent again to ${member.email}.`)
  }

  protected confirmRemove(member: Member): void {
    this.leaving.set(member)
    this.dialog
      .open<unknown, boolean>(this.confirm())
      .afterClosed()
      .subscribe(({ result }) => {
        if (!result) return
        this.removed.emit(member.email)
        this.status.set(`${member.name} was removed.`)
      })
  }
}

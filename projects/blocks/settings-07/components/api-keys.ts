import { DOCUMENT } from '@angular/common'
import { ChangeDetectionStrategy, Component, TemplateRef, inject, input, output, signal, viewChild } from '@angular/core'
import { IvBadge } from '@inlaylab/ivorie/badge'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_DIALOG_IMPORTS, IvDialog } from '@inlaylab/ivorie/dialog'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IV_TABLE_IMPORTS } from '@inlaylab/ivorie/table'
import { ApiKey } from '../data'

/** Keys list with create and revoke. Your app passes `keys` and the new `secret`, and handles the outputs. */
@Component({
  selector: 'app-settings-07-panel',
  imports: [IvBadge, IvButton, IV_CARD_IMPORTS, IV_DIALOG_IMPORTS, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS, IV_TABLE_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-6' },
  template: `
    <iv-card>
      <iv-card-header>
        <iv-card-title>Your keys</iv-card-title>
        <iv-card-description>A key can act as you. Keep it out of source control.</iv-card-description>
      </iv-card-header>
      <iv-card-content class="flex flex-col gap-4">
        <button ivButton type="button" class="self-start" data-create (click)="openCreate()">Create key</button>
        <iv-table>
          <thead ivTableHeader>
            <tr ivTableRow>
              <th ivTableHead>Name</th>
              <th ivTableHead>Created</th>
              <th ivTableHead>Last used</th>
              <th ivTableHead>Scopes</th>
              <th ivTableHead><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody ivTableBody>
            @for (key of keys(); track key.id) {
              <tr ivTableRow>
                <td ivTableCell>
                  <p class="font-medium">{{ key.name }}</p>
                  <p class="text-muted-foreground font-mono text-xs">{{ key.hint }}</p>
                </td>
                <td ivTableCell>{{ key.created }}</td>
                <td ivTableCell>{{ key.lastUsed }}</td>
                <td ivTableCell>
                  <span class="flex gap-1">
                    @for (scope of key.scopes; track scope) {
                      <iv-badge variant="secondary">{{ scope }}</iv-badge>
                    }
                  </span>
                </td>
                <td ivTableCell class="text-right">
                  <button ivButton variant="ghost" size="sm" type="button" [attr.aria-label]="'Revoke ' + key.name" (click)="confirmRevoke(key)">Revoke</button>
                </td>
              </tr>
            }
          </tbody>
        </iv-table>
        <p class="text-muted-foreground text-sm" aria-live="polite">{{ status() }}</p>
      </iv-card-content>
    </iv-card>

    <ng-template #createTpl>
      @if (made()) {
        <iv-dialog-header>
          <iv-dialog-title>Copy your key</iv-dialog-title>
          <iv-dialog-description>It is shown only once.</iv-dialog-description>
        </iv-dialog-header>
        <iv-field>
          <label ivLabel for="settings-07-secret">Secret</label>
          <input ivInput id="settings-07-secret" readonly class="font-mono" [value]="secret()" />
        </iv-field>
        <p class="text-muted-foreground text-sm" aria-live="polite">{{ copied() ? 'Copied.' : '' }}</p>
        <iv-dialog-footer>
          <button ivButton variant="outline" type="button" (click)="copy()">Copy</button>
          <button ivButton ivDialogClose>Done</button>
        </iv-dialog-footer>
      } @else {
        <iv-dialog-header>
          <iv-dialog-title>Create key</iv-dialog-title>
          <iv-dialog-description>Name it after what will use it.</iv-dialog-description>
        </iv-dialog-header>
        <iv-field>
          <label ivLabel for="settings-07-name">Name</label>
          <input ivInput id="settings-07-name" autocomplete="off" [value]="name()" (input)="name.set($any($event.target).value)" (keydown.enter)="create()" />
        </iv-field>
        <iv-dialog-footer>
          <button ivButton variant="outline" ivDialogClose>Cancel</button>
          <button ivButton type="button" data-confirm [disabled]="!name().trim()" (click)="create()">Create</button>
        </iv-dialog-footer>
      }
    </ng-template>

    <ng-template #revokeTpl>
      <iv-dialog-header>
        <iv-dialog-title>Revoke {{ leaving()?.name }}?</iv-dialog-title>
        <iv-dialog-description>Anything using this key stops working at once.</iv-dialog-description>
      </iv-dialog-header>
      <iv-dialog-footer>
        <button ivButton variant="outline" [ivDialogClose]="false">Cancel</button>
        <button ivButton variant="destructive" data-revoke [ivDialogClose]="true">Revoke key</button>
      </iv-dialog-footer>
    </ng-template>
  `,
})
export class ApiKeys {
  readonly keys = input.required<ApiKey[]>()
  readonly secret = input('')
  readonly created = output<string>()
  readonly revoked = output<string>()

  protected readonly name = signal('')
  protected readonly made = signal(false)
  protected readonly copied = signal(false)
  protected readonly leaving = signal<ApiKey | null>(null)
  protected readonly status = signal('')

  private readonly document = inject(DOCUMENT)
  private readonly dialog = inject(IvDialog)
  private readonly createTpl = viewChild.required<TemplateRef<unknown>>('createTpl')
  private readonly revokeTpl = viewChild.required<TemplateRef<unknown>>('revokeTpl')

  protected openCreate(): void {
    this.name.set('')
    this.made.set(false)
    this.copied.set(false)
    this.dialog.open(this.createTpl())
  }

  protected create(): void {
    const name = this.name().trim()
    if (!name) return
    this.created.emit(name)
    this.made.set(true)
  }

  protected copy(): void {
    void this.document.defaultView?.navigator.clipboard?.writeText(this.secret()).then(() => this.copied.set(true))
  }

  protected confirmRevoke(key: ApiKey): void {
    this.leaving.set(key)
    this.dialog
      .open<unknown, boolean>(this.revokeTpl())
      .afterClosed()
      .subscribe(({ result }) => {
        if (!result) return
        this.revoked.emit(key.id)
        this.status.set(`${key.name} was revoked.`)
      })
  }
}

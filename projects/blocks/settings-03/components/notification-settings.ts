import { ChangeDetectionStrategy, Component, output, signal } from '@angular/core'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IvLabel } from '@inlaylab/ivorie/input'
import { IV_RADIO_GROUP_IMPORTS } from '@inlaylab/ivorie/radio-group'
import { IvSwitch } from '@inlaylab/ivorie/switch'

export interface NotificationPrefs {
  mute: boolean
  digest: string
  on: string[]
}

const GROUPS = [
  {
    title: 'Email',
    items: [
      { id: 'mentions', label: 'Mentions', text: 'Someone mentions you in a comment.' },
      { id: 'invites', label: 'Invites', text: 'You are added to a project.' },
    ],
  },
  {
    title: 'Push',
    items: [
      { id: 'replies', label: 'Replies', text: 'A reply to your comment.' },
      { id: 'builds', label: 'Failed builds', text: 'A build you started fails.' },
    ],
  },
]

const DIGESTS = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'never', label: 'Never' },
]

/** Switches save as they change. Your app handles `changed`. */
@Component({
  selector: 'app-settings-03-panel',
  imports: [IV_CARD_IMPORTS, IV_FIELD_IMPORTS, IvLabel, IV_RADIO_GROUP_IMPORTS, IvSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-6' },
  template: `
    <iv-card>
      <iv-card-content>
        <iv-field orientation="horizontal">
          <div class="flex-1">
            <label ivLabel for="settings-03-mute">Mute all</label>
            <p ivFieldDescription>Stops every message below. Security email still arrives.</p>
          </div>
          <iv-switch id="settings-03-mute" [checked]="mute()" (checkedChange)="mute.set($event); emit()" />
        </iv-field>
      </iv-card-content>
    </iv-card>

    @for (group of groups; track group.title) {
      <iv-card>
        <iv-card-content>
          <fieldset ivFieldSet [disabled]="mute()">
            <legend ivFieldLegend>{{ group.title }}</legend>
            <iv-field-group>
              @for (item of group.items; track item.id) {
                <iv-field orientation="horizontal">
                  <div class="flex-1">
                    <label ivLabel [for]="'settings-03-' + item.id">{{ item.label }}</label>
                    <p ivFieldDescription>{{ item.text }}</p>
                  </div>
                  <iv-switch [id]="'settings-03-' + item.id" [disabled]="mute()" [checked]="on().includes(item.id)" (checkedChange)="set(item.id, $event)" />
                </iv-field>
              }
            </iv-field-group>
          </fieldset>
        </iv-card-content>
      </iv-card>
    }

    <iv-card>
      <iv-card-content>
        <fieldset ivFieldSet [disabled]="mute()">
          <legend ivFieldLegend id="settings-03-digest">Summary email</legend>
          <iv-radio-group aria-labelledby="settings-03-digest" [disabled]="mute()" [value]="digest()" (valueChange)="choose($event)">
            @for (option of digests; track option.value) {
              <iv-field orientation="horizontal">
                <iv-radio-group-item [value]="option.value" [id]="'settings-03-' + option.value" />
                <label ivLabel [for]="'settings-03-' + option.value">{{ option.label }}</label>
              </iv-field>
            }
          </iv-radio-group>
        </fieldset>
      </iv-card-content>
    </iv-card>
    <p class="text-muted-foreground text-sm" aria-live="polite">{{ status() }}</p>
  `,
})
export class NotificationSettings {
  readonly changed = output<NotificationPrefs>()

  protected readonly groups = GROUPS
  protected readonly digests = DIGESTS
  protected readonly mute = signal(false)
  protected readonly digest = signal('weekly')
  protected readonly on = signal<string[]>(['mentions', 'invites', 'builds'])
  protected readonly status = signal('')

  protected set(id: string, value: boolean): void {
    this.on.update((list) => (value ? [...list, id] : list.filter((x) => x !== id)))
    this.emit()
  }

  protected choose(value: unknown): void {
    this.digest.set(value as string)
    this.emit()
  }

  protected emit(): void {
    this.changed.emit({ mute: this.mute(), digest: this.digest(), on: this.on() })
    this.status.set('Saved.')
  }
}

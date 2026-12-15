import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IvInput } from '@inlaylab/ivorie/input'
import { IvMeter } from '@inlaylab/ivorie/meter'
import { IvModelPicker } from '@inlaylab/ivorie/model-picker'
import { models, usage } from './data'

export const meta = {
  title: 'AI Settings 01',
  description: 'Settings for an AI feature: the default model, an API key and this month’s usage.',
  category: 'ai',
  tags: ['settings', 'models', 'api key', 'usage'],
}

/** Replace `save()` with your API call. Keep the key on your server, never in the browser. */
@Component({
  selector: 'app-ai-settings-01',
  imports: [IvButton, IV_CARD_IMPORTS, IvInput, IvMeter, IvModelPicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full justify-center p-4 md:p-10' },
  template: `
    <div class="flex w-full max-w-lg flex-col gap-4">
      <h1 class="text-xl font-semibold tracking-tight">AI settings</h1>
      <iv-card>
        <iv-card-header>
          <iv-card-title role="heading" aria-level="2">Model and key</iv-card-title>
          <iv-card-description>Used for new chats in this workspace.</iv-card-description>
        </iv-card-header>
        <iv-card-content>
          <form class="flex flex-col gap-3" (submit)="save($event)">
            <div class="flex flex-col gap-1.5 text-sm font-medium">
              <!-- The picker names itself with its label; this is the same text for the eye. -->
              <span aria-hidden="true">Default model</span>
              <iv-model-picker class="w-full font-normal" label="Default model" [models]="models" [value]="model()" (valueChange)="model.set($event)" />
            </div>
            <label class="flex flex-col gap-1.5 text-sm font-medium">
              Provider API key
              <input ivInput type="password" name="key" autocomplete="off" placeholder="Paste a new key" />
            </label>
            <div class="flex items-center justify-between gap-3">
              <p class="text-muted-foreground text-sm" role="status">{{ saved() ? 'Saved' : '' }}</p>
              <button ivButton type="submit">Save</button>
            </div>
          </form>
        </iv-card-content>
      </iv-card>
      <iv-card>
        <iv-card-header>
          <iv-card-title role="heading" aria-level="2">Usage this month</iv-card-title>
        </iv-card-header>
        <iv-card-content class="flex flex-col gap-4">
          @for (row of usage; track row.label) {
            <iv-meter [label]="row.label" [value]="row.used" [max]="row.limit" [valueText]="row.text" />
          }
        </iv-card-content>
      </iv-card>
    </div>
  `,
})
export class AiSettings01 {
  protected readonly models = models
  protected readonly usage = usage
  protected readonly model = signal<string | null>(models[0].id)
  protected readonly saved = signal(false)

  protected save(event: Event): void {
    event.preventDefault()
    // Send this.model() and the key to your server here.
    this.saved.set(true)
  }
}

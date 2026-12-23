import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvVoiceInput } from '@inlaylab/ivorie/voice-input';

@Component({
  selector: 'demo-voice-input',
  imports: [IvVoiceInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-sm flex-col items-center gap-3">
      <iv-voice-input (recorded)="size.set($event.size)" />
      <p class="text-muted-foreground text-sm">
        {{ size() ? 'Voice note ready, ' + size() + ' bytes. It stays in this page.' : 'Add a voice note to the ticket.' }}
      </p>
    </div>
  `,
})
export default class VoiceInputDemo {
  protected readonly size = signal(0);
}

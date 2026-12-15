import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvLabel, IvTextarea } from '@inlaylab/ivorie/input';
import { IV_MENTION_IMPORTS, IvMentionEvent, IvMentionSources } from '@inlaylab/ivorie/mention';

@Component({
  selector: 'demo-mention',
  imports: [IV_MENTION_IMPORTS, IvLabel, IvTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid w-full max-w-md gap-2">
      <label ivLabel for="mention-note">Comment</label>
      <textarea
        ivTextarea
        id="mention-note"
        placeholder="Type @ to mention someone, / for a command"
        [ivMention]="sources"
        (mentioned)="last.set($event)"
      ></textarea>
      <p class="text-muted-foreground text-sm" aria-live="polite">
        @if (last(); as m) {
          Picked {{ m.trigger }}{{ m.item.value }}.
        } @else {
          Nothing picked yet.
        }
      </p>
    </div>
  `,
})
export default class MentionDemo {
  protected readonly last = signal<IvMentionEvent | null>(null);
  protected readonly sources: IvMentionSources = {
    '@': [
      { value: 'mara', label: 'Mara', description: 'Design' },
      { value: 'theo', label: 'Theo', description: 'Platform' },
      { value: 'ines', label: 'Ines', description: 'Support' },
      { value: 'oskar', label: 'Oskar', description: 'Billing' },
    ],
    '/': [
      { value: 'assign', label: 'assign', description: 'Give it to someone' },
      { value: 'label', label: 'label', description: 'Add a label' },
      { value: 'close', label: 'close', description: 'Close the ticket' },
    ],
  };
}

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { IvInput, IvLabel } from '@inlaylab/ivorie/input';
import { IV_MENTION_IMPORTS, IvMentionItem, IvMentionSources } from '@inlaylab/ivorie/mention';

const PEOPLE: IvMentionItem[] = [
  'Abel', 'Adele', 'Bruno', 'Carmen', 'Dario', 'Elif', 'Farah', 'Goran', 'Hana', 'Ivo', 'Jules', 'Kemal',
].map((name) => ({ value: name.toLowerCase(), label: name }));

@Component({
  selector: 'demo-mention-async',
  imports: [IV_MENTION_IMPORTS, IvInput, IvLabel, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid w-full max-w-sm gap-2">
      <label ivLabel for="mention-to">Share with</label>
      <input ivInput id="mention-to" placeholder="@name" [formControl]="to" [ivMention]="sources" ivMentionLabel="People" />
      <p class="text-muted-foreground text-sm">Value: {{ to.value || '(empty)' }}</p>
    </div>
  `,
})
export default class MentionAsyncDemo {
  protected readonly to = new FormControl('', { nonNullable: true });
  protected readonly sources: IvMentionSources = {
    // Stands in for a server search: answers after 150 ms with the first five matches.
    '@': (query) =>
      new Promise((resolve) =>
        setTimeout(() => resolve(PEOPLE.filter((p) => p.label.toLowerCase().startsWith(query.toLowerCase())).slice(0, 5)), 150),
      ),
  };
}

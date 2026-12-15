import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IV_TAGS_INPUT_IMPORTS } from '@inlaylab/ivorie/tags-input';

@Component({
  selector: 'demo-tags-input',
  imports: [IV_TAGS_INPUT_IMPORTS, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-sm flex-col gap-2">
      <label for="labels" class="text-sm font-medium">Labels</label>
      <iv-tags-input id="labels" placeholder="Add a label" [(ngModel)]="labels" />
      <p class="text-muted-foreground text-xs">Press Enter or type a comma to add.</p>
    </div>
  `,
})
export default class TagsInputDemo {
  protected readonly labels = signal(['bug', 'needs review']);
}

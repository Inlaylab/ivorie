import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IV_TAGS_INPUT_IMPORTS } from '@inlaylab/ivorie/tags-input';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'demo-tags-input-validate',
  imports: [IV_TAGS_INPUT_IMPORTS, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-sm flex-col gap-2">
      <label for="invite" class="text-sm font-medium">Invite by email</label>
      <iv-tags-input id="invite" max="5" placeholder="name@example.com" [validate]="isEmail" [(ngModel)]="emails" />
      <p class="text-muted-foreground text-xs">Up to 5 people. Paste a list split by commas or lines.</p>
    </div>
  `,
})
export default class TagsInputValidateDemo {
  protected readonly emails = signal(['ana@example.com']);
  protected readonly isEmail = (tag: string) => EMAIL.test(tag);
}

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { IV_TAGS_INPUT_IMPORTS } from '@inlaylab/ivorie/tags-input';

@Component({
  selector: 'demo-tags-input-reactive-forms',
  imports: [IV_TAGS_INPUT_IMPORTS, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-sm flex-col gap-2">
      <iv-tags-input aria-label="Topics" placeholder="Add a topic" [formControl]="topics" />
      <p class="text-muted-foreground text-sm">Value: [{{ value().join(', ') }}] · {{ topics.valid ? 'valid' : 'add at least one' }}</p>
    </div>
  `,
})
export default class TagsInputReactiveFormsDemo {
  readonly topics = new FormControl<string[]>([], { nonNullable: true, validators: Validators.required });
  protected readonly value = toSignal(this.topics.valueChanges, { initialValue: this.topics.value });
}

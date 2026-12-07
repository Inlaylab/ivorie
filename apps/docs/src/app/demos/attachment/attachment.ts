import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideFileText, lucideX } from '@ng-icons/lucide';
import { IV_ATTACHMENT_IMPORTS } from '@inlaylab/ivorie/attachment';

@Component({
  selector: 'demo-attachment',
  imports: [IV_ATTACHMENT_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-attachment-group class="w-full max-w-md gap-2">
      @for (file of files; track file.name) {
        <iv-attachment [state]="file.state">
          <iv-attachment-media><ng-icon [svg]="fileIcon" size="16" /></iv-attachment-media>
          <iv-attachment-content>
            <iv-attachment-title>{{ file.name }}</iv-attachment-title>
            <iv-attachment-description>{{ file.detail }}</iv-attachment-description>
          </iv-attachment-content>
          <iv-attachment-actions>
            <button ivAttachmentAction [attr.aria-label]="'Remove ' + file.name"><ng-icon [svg]="x" size="16" /></button>
          </iv-attachment-actions>
        </iv-attachment>
      }
    </iv-attachment-group>
  `,
})
export default class AttachmentDemo {
  protected readonly fileIcon = lucideFileText;
  protected readonly x = lucideX;
  protected readonly files = [
    { name: 'brief.pdf', detail: 'PDF, 240 KB', state: 'done' },
    { name: 'notes.md', detail: 'Uploading…', state: 'uploading' },
    { name: 'data.csv', detail: 'Upload failed', state: 'error' },
  ] as const;
}

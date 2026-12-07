import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideUpload } from '@ng-icons/lucide';
import { IV_FILE_UPLOAD_IMPORTS } from '@inlaylab/ivorie/file-upload';

@Component({
  selector: 'demo-file-upload',
  imports: [IV_FILE_UPLOAD_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-file-upload class="max-w-md" [(value)]="files" accept="image/*,.pdf" [maxSize]="2 * 1024 * 1024" maxFiles="4">
      <iv-file-upload-dropzone>
        <ng-icon [svg]="upload" size="20" />
        <span class="text-foreground font-medium">Drop files here or click to browse</span>
        <span>Images or PDF, up to 2 MB each, 4 files at most.</span>
      </iv-file-upload-dropzone>
      <iv-file-upload-list />
    </iv-file-upload>
  `,
})
export default class FileUploadDemo {
  protected readonly upload = lucideUpload;
  protected readonly files = signal<File[]>([]);
}

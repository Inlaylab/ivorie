import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideUpload } from '@ng-icons/lucide';
import { IV_AVATAR_IMPORTS } from '@inlaylab/ivorie/avatar';
import { FileUploadRejection, IV_FILE_UPLOAD_IMPORTS } from '@inlaylab/ivorie/file-upload';

@Component({
  selector: 'demo-file-upload-avatar',
  imports: [IV_FILE_UPLOAD_IMPORTS, IV_AVATAR_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-file-upload
      #upload="ivFileUpload"
      class="w-fit flex-row items-center gap-4"
      accept="image/*"
      [multiple]="false"
      [maxSize]="1024 * 1024"
      [(value)]="photo"
      (rejected)="error.set(message($event))"
      (valueChange)="error.set('')"
    >
      <iv-file-upload-dropzone class="size-20 rounded-full p-0" aria-label="Change profile photo">
        @if (photo()[0]; as file) {
          <iv-avatar class="size-full">
            <iv-avatar-image [src]="upload.preview(file) ?? ''" alt="" />
          </iv-avatar>
        } @else {
          <ng-icon [svg]="icon" size="20" />
        }
      </iv-file-upload-dropzone>
      <div class="grid gap-1 text-sm">
        <span class="font-medium">Profile photo</span>
        <span class="text-muted-foreground">PNG, JPG or GIF, up to 1 MB.</span>
        @if (error()) {
          <span class="text-destructive">{{ error() }}</span>
        }
      </div>
    </iv-file-upload>
  `,
})
export default class FileUploadAvatarDemo {
  protected readonly icon = lucideUpload;
  protected readonly photo = signal<File[]>([]);
  protected readonly error = signal('');

  protected message([first]: FileUploadRejection[]) {
    return first.reason === 'type' ? 'Pick an image file.' : 'That image is over 1 MB.';
  }
}

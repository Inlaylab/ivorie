import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIcon } from '@ng-icons/core';
import { lucideUpload } from '@ng-icons/lucide';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_FILE_UPLOAD_IMPORTS } from '@inlaylab/ivorie/file-upload';

@Component({
  selector: 'demo-file-upload-form',
  imports: [IV_FILE_UPLOAD_IMPORTS, ReactiveFormsModule, NgIcon, IvButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="grid w-full max-w-md gap-3" (submit)="$event.preventDefault(); submit()">
      <iv-file-upload [formControl]="ctrl" accept=".csv,.xlsx" maxFiles="2">
        <iv-file-upload-dropzone class="py-4">
          <ng-icon [svg]="upload" size="18" />
          <span>Add up to two spreadsheets (.csv or .xlsx)</span>
        </iv-file-upload-dropzone>
        <iv-file-upload-list />
      </iv-file-upload>
      <button ivButton type="submit" class="justify-self-start" [disabled]="ctrl.invalid">Import</button>
      @if (submitted()) {
        <p class="text-muted-foreground text-sm">Importing {{ submitted() }}.</p>
      }
    </form>
  `,
})
export default class FileUploadFormDemo {
  protected readonly upload = lucideUpload;
  protected readonly ctrl = new FormControl<File[]>([], { nonNullable: true, validators: Validators.required });
  protected readonly submitted = signal('');

  // Send the files with your HTTP client here.
  protected submit() {
    this.submitted.set(this.ctrl.value.map((f) => f.name).join(', '));
  }
}

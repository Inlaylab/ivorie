import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideUpload } from '@ng-icons/lucide';
import { IV_FILE_UPLOAD_IMPORTS } from '@inlaylab/ivorie/file-upload';

@Component({
  selector: 'demo-file-upload-progress',
  imports: [IV_FILE_UPLOAD_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-file-upload class="max-w-md" [value]="files()" [progress]="progress()" (valueChange)="onChange($event)">
      <iv-file-upload-dropzone>
        <ng-icon [svg]="upload" size="20" />
        <span class="text-foreground font-medium">Drop files to upload</span>
        <span>This demo fakes the upload: nothing leaves your browser.</span>
      </iv-file-upload-dropzone>
      <iv-file-upload-list />
    </iv-file-upload>
  `,
})
export default class FileUploadProgressDemo {
  protected readonly upload = lucideUpload;
  protected readonly files = signal<File[]>([]);
  protected readonly progress = signal(new Map<File, number>());
  private readonly timers = new Map<File, ReturnType<typeof setInterval>>();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.timers.forEach((t) => clearInterval(t)));
  }

  protected onChange(files: File[]) {
    this.files.set(files);
    for (const file of files) if (!this.timers.has(file)) this.send(file);
    for (const [file, timer] of this.timers) {
      if (!files.includes(file)) {
        clearInterval(timer);
        this.timers.delete(file);
      }
    }
  }

  // Stands in for your upload: with HttpClient, read `reportProgress` events and set the same map.
  private send(file: File) {
    this.setProgress(file, 0);
    const timer = setInterval(() => {
      const next = Math.min(100, (this.progress().get(file) ?? 0) + 5 + Math.random() * 15);
      this.setProgress(file, next);
      if (next === 100) clearInterval(timer);
    }, 300);
    this.timers.set(file, timer);
  }

  private setProgress(file: File, value: number) {
    this.progress.update((map) => new Map(map).set(file, Math.round(value)));
  }
}

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvToastService } from '@inlaylab/ivorie/toast';

@Component({
  selector: 'demo-toast-promise',
  imports: [IvButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex gap-2">
      <button ivButton variant="outline" (click)="save(true)">Save draft</button>
      <button ivButton variant="ghost" (click)="save(false)">Save, then fail</button>
    </div>
  `,
})
export default class ToastPromiseDemo {
  private readonly toast = inject(IvToastService);

  save(ok: boolean) {
    const request = new Promise<number>((resolve, reject) => setTimeout(() => (ok ? resolve(3) : reject(new Error('The server is busy'))), 1500));
    this.toast.promise(request, {
      loading: 'Saving the draft',
      success: (n) => `Draft saved, version ${n}`,
      error: (e) => `Could not save: ${(e as Error).message}`,
    });
  }
}

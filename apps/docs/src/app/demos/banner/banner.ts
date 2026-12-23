import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_BANNER_IMPORTS } from '@inlaylab/ivorie/banner';

@Component({
  selector: 'demo-banner',
  imports: [IvButton, IV_BANNER_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-md flex-col items-start gap-3">
      <iv-banner [(open)]="open" aria-label="Maintenance">
        <p>The database is read only on Sunday from 02:00 to 02:30.</p>
        <button ivBannerClose></button>
      </iv-banner>
      @if (!open()) {
        <button ivButton variant="outline" (click)="open.set(true)">Show again</button>
      }
    </div>
  `,
})
export default class BannerDemo {
  protected readonly open = signal(true);
}

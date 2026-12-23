import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { IV_ATTACHMENT_IMPORTS } from '@inlaylab/ivorie/attachment';

// Small bar charts, standing in for the user's screenshots.
const shot = (accent: string, bars: number[]) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#f4f4f5"/>${bars
      .map((h, i) => `<rect x="${14 + i * 18}" y="${82 - h}" width="12" height="${h}" rx="2" fill="${i === bars.length - 1 ? accent : '#a1a1aa'}"/>`)
      .join('')}</svg>`,
  )}`;

@Component({
  selector: 'demo-attachment-images',
  imports: [IV_ATTACHMENT_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-attachment-group class="w-full max-w-md gap-3">
      @for (image of images; track image.name) {
        <iv-attachment orientation="vertical" [state]="image.state">
          <iv-attachment-media variant="image"><img [src]="image.src" [alt]="image.alt" /></iv-attachment-media>
          <iv-attachment-content>
            <iv-attachment-title>{{ image.name }}</iv-attachment-title>
            <iv-attachment-description>{{ image.detail }}</iv-attachment-description>
          </iv-attachment-content>
          <iv-attachment-actions>
            <button ivAttachmentAction [attr.aria-label]="'Remove ' + image.name"><ng-icon [svg]="x" size="16" /></button>
          </iv-attachment-actions>
        </iv-attachment>
      }
    </iv-attachment-group>
  `,
})
export default class AttachmentImagesDemo {
  protected readonly x = lucideX;
  protected readonly images = [
    { name: 'signups.png', detail: '48 KB', state: 'done', src: shot('#2563eb', [30, 44, 38, 64]), alt: 'Bar chart of weekly sign-ups' },
    { name: 'revenue.png', detail: 'Uploading…', state: 'uploading', src: shot('#16a34a', [20, 34, 40, 62]), alt: 'Bar chart of monthly revenue' },
    { name: 'churn.png', detail: 'Upload failed', state: 'error', src: shot('#dc2626', [50, 42, 30, 24]), alt: 'Bar chart of churn' },
  ] as const;
}

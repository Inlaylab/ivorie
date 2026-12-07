import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideFileText } from '@ng-icons/lucide';
import { IV_ATTACHMENT_IMPORTS } from '@inlaylab/ivorie/attachment';
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble';
import { IV_MESSAGE_IMPORTS } from '@inlaylab/ivorie/message';

// A small bar chart, standing in for a screenshot the user attached.
const CHART = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#f4f4f5"/><g fill="#a1a1aa"><rect x="14" y="52" width="12" height="30" rx="2"/><rect x="32" y="38" width="12" height="44" rx="2"/><rect x="50" y="44" width="12" height="38" rx="2"/></g><rect x="68" y="18" width="12" height="64" rx="2" fill="#2563eb"/></svg>',
)}`;

@Component({
  selector: 'demo-message-attachment',
  imports: [IV_MESSAGE_IMPORTS, IV_BUBBLE_IMPORTS, IV_ATTACHMENT_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-message align="end" class="w-full max-w-lg">
      <iv-message-content class="items-end">
        <iv-attachment-group class="justify-end">
          <iv-attachment orientation="vertical" size="sm">
            <iv-attachment-media variant="image"><img [src]="chart" alt="Bar chart of weekly sign-ups" /></iv-attachment-media>
            <iv-attachment-content><iv-attachment-title>signups.png</iv-attachment-title></iv-attachment-content>
          </iv-attachment>
          <iv-attachment size="sm">
            <iv-attachment-media><ng-icon [svg]="fileIcon" size="16" /></iv-attachment-media>
            <iv-attachment-content>
              <iv-attachment-title>q3-report.pdf</iv-attachment-title>
              <iv-attachment-description>PDF, 2.4 MB</iv-attachment-description>
            </iv-attachment-content>
          </iv-attachment>
        </iv-attachment-group>
        <iv-bubble align="end"><iv-bubble-content>Why did sign-ups jump in week 4?</iv-bubble-content></iv-bubble>
      </iv-message-content>
    </iv-message>
  `,
})
export default class MessageAttachmentDemo {
  protected readonly chart = CHART;
  protected readonly fileIcon = lucideFileText;
}

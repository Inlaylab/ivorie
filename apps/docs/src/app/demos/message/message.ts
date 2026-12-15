import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_AVATAR_IMPORTS } from '@inlaylab/ivorie/avatar';
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble';
import { IV_MESSAGE_IMPORTS } from '@inlaylab/ivorie/message';

@Component({
  selector: 'demo-message',
  imports: [IV_MESSAGE_IMPORTS, IV_BUBBLE_IMPORTS, IV_AVATAR_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-message-group class="w-full max-w-md">
      <iv-message align="end">
        <iv-message-content>
          <iv-bubble align="end"><iv-bubble-content>Can you sum up the 1.8 release?</iv-bubble-content></iv-bubble>
        </iv-message-content>
      </iv-message>
      <iv-message>
        <iv-message-avatar>
          <iv-avatar><iv-avatar-fallback>AI</iv-avatar-fallback></iv-avatar>
        </iv-message-avatar>
        <iv-message-content>
          <iv-message-header>Assistant</iv-message-header>
          <p>It adds chat parts: messages, bubbles, attachments, and a scroller that follows new replies.</p>
          <iv-message-footer>Just now</iv-message-footer>
        </iv-message-content>
      </iv-message>
    </iv-message-group>
  `,
})
export default class MessageDemo {}

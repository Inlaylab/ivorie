import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core'
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble'
import { IV_MESSAGE_IMPORTS } from '@inlaylab/ivorie/message'
import { IvResponse } from '@inlaylab/ivorie/response'
import { ChatMessage } from '../data'

/** A user message in a bubble on the right; a reply as plain Markdown on the left. */
@Component({
  selector: 'app-chat-02-message',
  imports: [IV_BUBBLE_IMPORTS, IV_MESSAGE_IMPORTS, IvResponse],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (message().role === 'user') {
      <iv-message align="end">
        <iv-message-content>
          <iv-bubble align="end">
            <iv-bubble-content class="whitespace-pre-wrap">{{ message().text }}</iv-bubble-content>
          </iv-bubble>
        </iv-message-content>
      </iv-message>
    } @else {
      <iv-message>
        <iv-message-content class="w-full">
          <iv-response [content]="message().text" [streaming]="streaming()" />
        </iv-message-content>
      </iv-message>
    }
  `,
})
export class ChatMessageView {
  readonly message = input.required<ChatMessage>()
  /** The reply is still arriving. */
  readonly streaming = input(false, { transform: booleanAttribute })
}

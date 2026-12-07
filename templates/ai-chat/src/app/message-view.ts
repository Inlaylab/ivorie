import { ChangeDetectionStrategy, Component, booleanAttribute, input, output } from '@angular/core';
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble';
import { IvCodeBlockCopyButton } from '@inlaylab/ivorie/code-block';
import { IV_MESSAGE_IMPORTS } from '@inlaylab/ivorie/message';
import { IvPlan } from '@inlaylab/ivorie/plan';
import { IvReasoning } from '@inlaylab/ivorie/reasoning';
import { IvResponse } from '@inlaylab/ivorie/response';
import { IvSources } from '@inlaylab/ivorie/sources';
import { IvTool } from '@inlaylab/ivorie/tool';
import { Message } from './chat-client';

/** A user message in a bubble; a reply with its thinking, plan, tool calls, text and sources. */
@Component({
  selector: 'app-message',
  imports: [IV_BUBBLE_IMPORTS, IvCodeBlockCopyButton, IV_MESSAGE_IMPORTS, IvPlan, IvReasoning, IvResponse, IvSources, IvTool],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @let m = message();
    @if (m.role === 'user') {
      <iv-message align="end">
        <iv-message-content>
          <iv-bubble align="end">
            <iv-bubble-content class="whitespace-pre-wrap">{{ m.text }}</iv-bubble-content>
          </iv-bubble>
          @if (m.files?.length) {
            <ul class="flex flex-wrap justify-end gap-1.5" aria-label="Attached files">
              @for (f of m.files; track f) {
                <li class="bg-muted text-muted-foreground max-w-48 truncate rounded-md px-2 py-1 text-xs">{{ f }}</li>
              }
            </ul>
          }
        </iv-message-content>
      </iv-message>
    } @else {
      <iv-message>
        <iv-message-content class="flex w-full flex-col gap-3">
          @if (m.reasoning) {
            <iv-reasoning [streaming]="streaming() && !m.text">{{ m.reasoning }}</iv-reasoning>
          }
          @if (m.plan) {
            <iv-plan [steps]="m.plan" />
          }
          @for (tool of m.tools; track $index) {
            <iv-tool
              [name]="tool.name"
              [kind]="tool.kind"
              [status]="tool.status"
              [args]="tool.args"
              [result]="tool.result"
              (approve)="decide.emit({ tool: $index, approved: true })"
              (deny)="decide.emit({ tool: $index, approved: false })"
            />
          }
          @if (m.text) {
            <iv-response [content]="m.text" [streaming]="streaming()" />
          }
          @if (m.sources) {
            <iv-sources [sources]="m.sources" />
          }
          <ng-content />
          @if (m.text && !streaming()) {
            <iv-message-footer class="-ms-1.5">
              <button ivCodeBlockCopyButton size="icon-sm" [value]="m.text"></button>
            </iv-message-footer>
          }
        </iv-message-content>
      </iv-message>
    }
  `,
})
export class MessageView {
  readonly message = input.required<Message>();
  /** The reply is still arriving. */
  readonly streaming = input(false, { transform: booleanAttribute });
  readonly decide = output<{ tool: number; approved: boolean }>();
}

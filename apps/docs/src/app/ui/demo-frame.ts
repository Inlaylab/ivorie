import { ChangeDetectionStrategy, Component, Type, computed, inject, input, signal } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvIdGenerator } from '@inlaylab/ivorie/core';
import type { DocDemoSource } from '../content/types';
import { CopyButton } from './copy-button';
import { TrustedHtmlPipe } from './trusted-html.pipe';

/** Lines shown before the code needs Expand. */
const COLLAPSED_LINES = 14;

/** A live demo on the theme's page ground, its source right under it on a pane. Long code starts collapsed. */
@Component({
  selector: 'docs-demo-frame',
  imports: [NgComponentOutlet, IvButton, CopyButton, TrustedHtmlPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'not-prose my-8 block' },
  template: `
    <!-- The demo host fills the frame and centers its children, so a w-full child gets real width and wide ones shrink on phones. -->
    <div
      class="docs-stage docs-preview docs-demo theme-nacre flex min-h-32 w-full rounded-t-lg items-center justify-center-safe overflow-x-auto p-4 sm:p-8 *:grid *:w-full *:grid-cols-1 *:justify-items-center-safe"
    >
      <ng-container [ngComponentOutlet]="demo()" />
    </div>
    <div class="docs-code docs-pane relative rounded-b-lg" [attr.data-collapsed]="(long() && collapsed()) || null">
      <docs-copy-button class="bg-card absolute top-2 right-2 z-10 rounded-md" [text]="source().raw" />
      <div [id]="codeId" [innerHTML]="source().code | trustedHtml"></div>
      @if (long()) {
        <div
          class="flex justify-center p-2"
          [class]="collapsed() ? 'from-card via-card/80 absolute inset-x-0 bottom-0 h-20 items-end rounded-b-lg bg-linear-to-t to-transparent' : ''"
        >
          <button
            ivButton
            type="button"
            variant="secondary"
            size="sm"
            [attr.aria-expanded]="!collapsed()"
            [attr.aria-controls]="codeId"
            (click)="collapsed.set(!collapsed())"
          >
            {{ collapsed() ? 'Expand' : 'Collapse' }}
          </button>
        </div>
      }
    </div>
  `,
})
export class DemoFrame {
  readonly demo = input.required<Type<unknown>>();
  readonly source = input.required<DocDemoSource>();

  protected readonly codeId = inject(IvIdGenerator).next('docs-code');
  protected readonly long = computed(() => this.source().raw.trimEnd().split('\n').length > COLLAPSED_LINES);
  protected readonly collapsed = signal(true);
}

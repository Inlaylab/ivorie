import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * A picture of a block, a component demo or a template, made by tools/docs/thumbs.ts. It leads to the live thing
 * and never replaces it. Only the picture of the current mode loads: a hidden lazy image stays unfetched.
 */
@Component({
  selector: 'docs-thumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'docs-thumb bg-muted block aspect-[16/10] overflow-hidden' },
  template: `
    <img class="size-full object-cover dark:hidden" [attr.loading]="eager() ? 'eager' : 'lazy'" decoding="async" width="640" height="400" alt="" [src]="'thumbs/' + kind() + '/' + name() + '-light.webp'" />
    <img class="hidden size-full object-cover dark:block" [attr.loading]="eager() ? 'eager' : 'lazy'" decoding="async" width="640" height="400" alt="" [src]="'thumbs/' + kind() + '/' + name() + '-dark.webp'" />
  `,
})
export class Thumb {
  readonly kind = input.required<'block' | 'demo' | 'template'>();
  readonly name = input.required<string>();
  /** For pictures on the first screen. */
  readonly eager = input(false);
}

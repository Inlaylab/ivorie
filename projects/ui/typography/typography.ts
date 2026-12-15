import { Directive, ElementRef, computed, inject, input } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'

export type IvHeadingLevel = 'h1' | 'h2' | 'h3' | 'h4'

/**
 * A heading with the theme's type scale. The look follows the tag; give a value to keep the tag and change the
 * look: `<h2 ivHeading="h3">`.
 */
@Directive({
  selector: '[ivHeading]',
  host: { 'data-slot': 'heading', '[attr.data-level]': 'level()', '[class]': 'classes()' },
})
export class IvHeading {
  private readonly tag = (inject(ElementRef).nativeElement as HTMLElement).tagName.toLowerCase()
  readonly ivHeading = input<IvHeadingLevel | ''>('')
  readonly class = input('')

  protected readonly level = computed(() => this.ivHeading() || this.tag)
  protected readonly classes = computed(() => cn('cn-heading scroll-m-20 text-balance', this.class()))
}

/** Long text you do not control, such as Markdown output: headings, lists, links, code and quotes get the theme's look. */
@Directive({
  selector: '[ivProse]',
  host: { 'data-slot': 'prose', '[class]': 'classes()' },
})
export class IvProse {
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-prose', this.class()))
}

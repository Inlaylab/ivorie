import { Directive, ElementRef, afterRenderEffect, computed, contentChildren, forwardRef, inject, input, signal } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'

/** A table of contents that marks the section on screen. Links point at section ids: `href="#usage"`. */
@Directive({
  selector: '[ivScrollSpy]',
  host: { 'data-slot': 'scroll-spy' },
})
export class IvScrollSpy {
  /** Which part of the screen counts, as an IntersectionObserver margin. By default the top 40%. */
  readonly rootMargin = input('0px 0px -60% 0px')
  /** Id of the marked section. */
  readonly active = signal('')

  private readonly links = contentChildren(forwardRef(() => IvScrollSpyLink), { descendants: true })

  constructor() {
    const doc = (inject(ElementRef).nativeElement as HTMLElement).ownerDocument
    afterRenderEffect((onCleanup) => {
      const ids = this.links().map((link) => link.section())
      const Observer = doc.defaultView?.IntersectionObserver
      if (!Observer) return
      const visible = new Set<string>()
      const seen = new Observer(
        (entries) => {
          for (const e of entries) e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)
          // Between two headings nothing shows: the last one stays marked.
          const first = ids.find((id) => visible.has(id))
          if (first) this.active.set(first)
        },
        { rootMargin: this.rootMargin() },
      )
      for (const id of ids) {
        const section = doc.getElementById(id)
        if (section) seen.observe(section)
      }
      onCleanup(() => seen.disconnect())
    })
  }
}

@Directive({
  selector: 'a[ivScrollSpyLink]',
  host: {
    'data-slot': 'scroll-spy-link',
    '[attr.aria-current]': 'current() ? "location" : null',
    '[attr.data-active]': 'current() ? "" : null',
    '[class]': 'classes()',
  },
})
export class IvScrollSpyLink {
  private readonly spy = inject(IvScrollSpy)
  private readonly el: HTMLAnchorElement = inject(ElementRef).nativeElement
  readonly class = input('')

  protected readonly current = computed(() => this.spy.active() !== '' && this.spy.active() === this.section())
  protected readonly classes = computed(() => cn('cn-scroll-spy-link block', this.class()))

  /** The id after `#` in the link. */
  section(): string {
    return decodeURIComponent(this.el.getAttribute('href')?.split('#')[1] ?? '')
  }
}

export const IV_SCROLL_SPY_IMPORTS = [IvScrollSpy, IvScrollSpyLink] as const

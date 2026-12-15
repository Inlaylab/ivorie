import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core'
import { ivReducedMotion, ivWhileVisible } from '@inlaylab/ivorie/core'

/**
 * Brings an element in the first time it scrolls into view. Content already on screen, and the server render,
 * stay as they are. Under reduced motion nothing is hidden.
 */
@Directive({
  selector: '[ivReveal]',
  host: { class: 'cn-reveal' },
})
export class IvReveal {
  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement
    const destroyed = inject(DestroyRef)
    afterNextRender(() => {
      if (ivReducedMotion(el.ownerDocument)) return
      let first = true
      let stop: () => void = () => {}
      stop = ivWhileVisible(el, (visible) => {
        if (first && !visible) el.setAttribute('data-reveal', 'hidden')
        else if (!first && visible) el.setAttribute('data-reveal', 'shown')
        if (visible) stop()
        first = false
      })
      destroyed.onDestroy(() => stop())
    })
  }
}

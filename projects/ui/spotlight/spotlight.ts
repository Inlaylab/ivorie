import { Directive, ElementRef, inject } from '@angular/core'

/** A soft light that follows the pointer over an element, such as a card in a grid. The theme draws it. */
@Directive({
  selector: '[ivSpotlight]',
  host: { 'data-spotlight': '', class: 'cn-spotlight relative isolate', '(pointermove)': 'follow($event)' },
})
export class IvSpotlight {
  private readonly el: HTMLElement = inject(ElementRef).nativeElement

  protected follow(event: PointerEvent): void {
    const box = this.el.getBoundingClientRect()
    this.el.style.setProperty('--iv-spot-x', `${event.clientX - box.left}px`)
    this.el.style.setProperty('--iv-spot-y', `${event.clientY - box.top}px`)
  }
}

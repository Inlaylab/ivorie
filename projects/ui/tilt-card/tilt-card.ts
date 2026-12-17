import { Directive, ElementRef, inject, input, numberAttribute } from '@angular/core'
import { ivReducedMotion } from '@inlaylab/ivorie/core'

/**
 * Leans a card toward the pointer. Mouse and pen only, and not under reduced motion. The card's content and focus
 * order do not change.
 */
@Directive({
  selector: '[ivTiltCard]',
  host: {
    'data-tilt': '',
    class: 'transition-transform duration-200 ease-out',
    '(pointermove)': 'lean($event)',
    '(pointerleave)': 'rest()',
  },
})
export class IvTiltCard {
  private readonly el: HTMLElement = inject(ElementRef).nativeElement
  /** Most degrees it leans, at the edges. */
  readonly tilt = input(6, { transform: numberAttribute })

  protected lean(event: PointerEvent): void {
    if (event.pointerType === 'touch' || ivReducedMotion(this.el.ownerDocument)) return
    const box = this.el.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    const deg = (n: number) => `${Math.round(n * 2 * this.tilt() * 100) / 100}deg`
    this.el.style.transform = `perspective(1000px) rotateX(${deg(-y)}) rotateY(${deg(x)})`
  }

  protected rest(): void {
    this.el.style.transform = ''
  }
}

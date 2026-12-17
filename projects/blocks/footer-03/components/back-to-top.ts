import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'

/** Scrolls the window to the top. Your CSS `scroll-behavior` decides if it glides. */
@Component({
  selector: 'app-footer-03-top',
  imports: [IvButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button ivButton variant="outline" class="min-h-11" (click)="go()">Back to top</button>`,
})
export class BackToTop {
  private readonly doc = inject(DOCUMENT)

  protected go(): void {
    this.doc.defaultView?.scrollTo({ top: 0 })
  }
}

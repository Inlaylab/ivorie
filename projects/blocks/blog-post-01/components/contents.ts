import { ChangeDetectionStrategy, Component, input, output } from '@angular/core'
import { IV_SCROLL_SPY_IMPORTS } from '@inlaylab/ivorie/scroll-spy'
import type { Section } from '../data'

/** The table of contents. It marks the section on screen. */
@Component({
  selector: 'app-blog-post-01-contents',
  imports: [IV_SCROLL_SPY_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <nav ivScrollSpy aria-label="Contents">
      <p class="mb-2 text-sm font-medium">Contents</p>
      <ul>
        @for (s of sections(); track s.id) {
          <li><a ivScrollSpyLink class="flex min-h-11 items-center @4xl:min-h-8" [attr.href]="'#' + s.id" (click)="go($event, s.id)">{{ s.title }}</a></li>
        }
      </ul>
    </nav>
  `,
})
export class Contents {
  readonly sections = input.required<Section[]>()
  readonly picked = output<string>()

  protected go(event: MouseEvent, id: string): void {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    // With a <base href>, a bare #id leaves the current route. Scroll here instead.
    event.preventDefault()
    this.picked.emit(id)
  }
}

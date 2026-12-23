import { ChangeDetectionStrategy, Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { BackToTop } from './components/back-to-top'
import { links } from './data'

export const meta = {
  title: 'Footer 03',
  description: 'A small one line footer with links and a back to top button.',
  category: 'footer',
  tags: ['minimal', 'links'],
}

/** The small footer. */
@Component({
  selector: 'app-footer-03',
  imports: [BackToTop, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <footer class="border-t py-4">
      <div class="mx-auto flex w-full max-w-6xl flex-col items-start gap-3 px-4 text-sm md:px-6 @2xl:flex-row @2xl:items-center @2xl:justify-between">
        <p class="text-muted-foreground">© 2026 Acme</p>
        <nav aria-label="Footer">
          <ul class="flex flex-wrap gap-x-5">
            @for (l of links; track l.label) {
              <li><a class="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center" routerLink=".">{{ l.label }}</a></li>
            }
          </ul>
        </nav>
        <app-footer-03-top />
      </div>
    </footer>
  `,
})
export class Footer03 {
  protected readonly links = links
}

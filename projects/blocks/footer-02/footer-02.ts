import { ChangeDetectionStrategy, Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { SubscribeForm } from './components/subscribe-form'
import { links } from './data'

export const meta = {
  title: 'Footer 02',
  description: 'A site footer with a release notes sign up and one row of links.',
  category: 'footer',
  tags: ['newsletter', 'form', 'links'],
}

/** The site footer with a sign up. */
@Component({
  selector: 'app-footer-02',
  imports: [SubscribeForm, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <footer class="border-t py-10">
      <div class="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 md:px-6">
        <div class="grid grid-cols-1 gap-6 @3xl:grid-cols-2">
          <div class="flex flex-col gap-2">
            <h2 class="font-heading text-xl font-semibold">Release notes by email</h2>
            <p class="text-muted-foreground max-w-prose text-sm">One email when we ship, about twice a month. Unsubscribe from any of them.</p>
          </div>
          <app-footer-02-subscribe />
        </div>
        <div class="flex flex-wrap items-center justify-between gap-4 border-t pt-6 text-sm">
          <nav aria-label="Footer">
            <ul class="flex flex-wrap gap-x-5">
              @for (l of links; track l.label) {
                <li><a class="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center" routerLink=".">{{ l.label }}</a></li>
              }
            </ul>
          </nav>
          <p class="text-muted-foreground">© 2026 Acme</p>
        </div>
      </div>
    </footer>
  `,
})
export class Footer02 {
  protected readonly links = links
}

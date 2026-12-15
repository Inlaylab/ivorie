import { ChangeDetectionStrategy, Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IvStatus } from '@inlaylab/ivorie/status'
import { Wordmark } from './components/wordmark'
import { columns } from './data'

export const meta = {
  title: 'Footer 01',
  description: 'A site footer with the brand, four columns of links and the system status.',
  category: 'footer',
  tags: ['navigation', 'links', 'status'],
}

/** The site footer. */
@Component({
  selector: 'app-footer-01',
  imports: [IvStatus, Wordmark, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <footer class="border-t py-10">
      <div class="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 md:px-6">
        <div class="grid grid-cols-1 gap-8 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)]">
          <div class="flex flex-col gap-3">
            <app-footer-01-wordmark />
            <p class="text-muted-foreground max-w-xs text-sm">Deploys, API usage and agents for developer teams.</p>
          </div>
          <div class="grid grid-cols-2 gap-6 @2xl:grid-cols-4">
            @for (c of columns; track c.title) {
              <nav [attr.aria-labelledby]="'footer-01-' + c.title">
                <h2 class="text-sm font-medium" [id]="'footer-01-' + c.title">{{ c.title }}</h2>
                <ul class="mt-1">
                  @for (l of c.links; track l.label) {
                    <li><a class="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center text-sm" routerLink=".">{{ l.label }}</a></li>
                  }
                </ul>
              </nav>
            }
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-4 border-t pt-6 text-sm">
          <p class="text-muted-foreground">© 2026 Acme</p>
          <a class="inline-flex min-h-11 items-center" routerLink="."><iv-status statusLabel="status page">All systems operational</iv-status></a>
        </div>
      </div>
    </footer>
  `,
})
export class Footer01 {
  protected readonly columns = columns
}

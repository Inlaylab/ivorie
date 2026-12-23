import { ChangeDetectionStrategy, Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_SHEET_IMPORTS } from '@inlaylab/ivorie/sheet'
import { links } from './data'

export const meta = {
  title: 'Navbar 01',
  description: 'A simple site header: wordmark, page links, sign in and one main action, with a sheet menu on phones.',
  category: 'navbar',
  tags: ['marketing', 'header', 'menu'],
}

/** The site header. Replace the links with your pages. */
@Component({
  selector: 'app-navbar-01',
  imports: [IvButton, IV_SHEET_IMPORTS, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <header class="bg-background border-b">
      <div class="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4 md:px-6">
        <a routerLink="." class="flex h-11 items-center gap-2 font-semibold">
          <svg viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true"><path d="M12 3 22 21h-6l-4-7-4 7H2z" /></svg>
          Acme
        </a>
        <nav aria-label="Main" class="hidden @3xl:block">
          <ul class="flex gap-1">
            @for (l of links; track l.fragment) {
              <li><a ivButton variant="ghost" class="h-11" routerLink="." [fragment]="l.fragment">{{ l.label }}</a></li>
            }
          </ul>
        </nav>
        <div class="ml-auto hidden gap-2 @3xl:flex">
          <a ivButton variant="ghost" class="h-11" routerLink="." fragment="sign-in">Sign in</a>
          <a ivButton class="h-11" routerLink="." fragment="start">Start deploying</a>
        </div>
        <button ivButton variant="outline" class="ml-auto h-11 @3xl:hidden" [ivSheetTrigger]="menu">Menu</button>
      </div>
    </header>

    <ng-template #menu>
      <iv-sheet-header><iv-sheet-title>Menu</iv-sheet-title></iv-sheet-header>
      <nav aria-label="Menu" class="px-4">
        <ul class="flex flex-col gap-1">
          @for (l of links; track l.fragment) {
            <li><a ivButton variant="ghost" class="h-11 w-full justify-start" routerLink="." [fragment]="l.fragment" ivSheetClose>{{ l.label }}</a></li>
          }
        </ul>
      </nav>
      <iv-sheet-footer>
        <a ivButton class="h-11" routerLink="." fragment="start" ivSheetClose>Start deploying</a>
        <a ivButton variant="outline" class="h-11" routerLink="." fragment="sign-in" ivSheetClose>Sign in</a>
      </iv-sheet-footer>
    </ng-template>
  `,
})
export class Navbar01 {
  protected readonly links = links
}

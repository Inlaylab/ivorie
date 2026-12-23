import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_SHEET_IMPORTS } from '@inlaylab/ivorie/sheet'
import { links } from './data'

export const meta = {
  title: 'Navbar 03',
  description: 'A floating header that stays at the top, marks the current link, and opens a bottom sheet on phones.',
  category: 'navbar',
  tags: ['marketing', 'header', 'floating', 'sticky'],
}

/** The floating header. Set `current` from your router. */
@Component({
  selector: 'app-navbar-03',
  imports: [IvButton, IV_SHEET_IMPORTS, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container sticky top-0 z-40 block w-full' },
  template: `
    <div class="mx-auto w-full max-w-6xl px-4 pt-3 md:px-6">
      <header class="bg-card text-card-foreground flex h-14 items-center gap-2 rounded-xl border pr-1.5 pl-4 shadow-md">
        <a routerLink="." class="flex h-11 items-center gap-2 font-semibold">
          <svg viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true"><path d="M12 3 22 21h-6l-4-7-4 7H2z" /></svg>
          Acme
        </a>
        <nav aria-label="Main" class="mx-auto hidden @3xl:block">
          <ul class="flex gap-1">
            @for (l of links; track l.fragment) {
              <li>
                <a
                  ivButton
                  [variant]="current() === l.fragment ? 'secondary' : 'ghost'"
                  class="h-11"
                  routerLink="." [fragment]="l.fragment"
                  [attr.aria-current]="current() === l.fragment ? 'page' : null"
                  (click)="current.set(l.fragment)"
                  >{{ l.label }}</a
                >
              </li>
            }
          </ul>
        </nav>
        <a ivButton class="ml-auto h-11 @3xl:ml-0" routerLink="." fragment="start">Start deploying</a>
        <button ivButton variant="outline" class="h-11 @3xl:hidden" [ivSheetTrigger]="menu" [ivSheetConfig]="{ side: 'bottom' }">Menu</button>
      </header>
    </div>

    <ng-template #menu>
      <iv-sheet-header><iv-sheet-title>Menu</iv-sheet-title></iv-sheet-header>
      <nav aria-label="Menu" class="px-4 pb-4">
        <ul class="flex flex-col gap-1">
          @for (l of links; track l.fragment) {
            <li>
              <a
                ivButton
                [variant]="current() === l.fragment ? 'secondary' : 'ghost'"
                class="h-11 w-full justify-start"
                routerLink="." [fragment]="l.fragment"
                [attr.aria-current]="current() === l.fragment ? 'page' : null"
                (click)="current.set(l.fragment)"
                ivSheetClose
                >{{ l.label }}</a
              >
            </li>
          }
          <li><a ivButton variant="outline" class="h-11 w-full" routerLink="." fragment="sign-in" ivSheetClose>Sign in</a></li>
        </ul>
      </nav>
    </ng-template>
  `,
})
export class Navbar03 {
  protected readonly links = links
  protected readonly current = signal(links[0].fragment)
}

import { ChangeDetectionStrategy, Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_NAVIGATION_MENU_IMPORTS, navigationMenuTriggerStyle } from '@inlaylab/ivorie/navigation-menu'
import { IV_SHEET_IMPORTS } from '@inlaylab/ivorie/sheet'
import { links, products } from './data'

export const meta = {
  title: 'Navbar 02',
  description: 'A site header with a menu of products, each with a line about it, and a sheet menu on phones.',
  category: 'navbar',
  tags: ['marketing', 'header', 'menu', 'products'],
}

/** The site header with a product menu. Replace the products and links with yours. */
@Component({
  selector: 'app-navbar-02',
  imports: [IvButton, IV_NAVIGATION_MENU_IMPORTS, IV_SHEET_IMPORTS, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <header class="bg-background border-b">
      <div class="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4 md:px-6">
        <a routerLink="." class="flex h-11 items-center gap-2 font-semibold">
          <svg viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true"><path d="M12 3 22 21h-6l-4-7-4 7H2z" /></svg>
          Acme
        </a>
        <iv-navigation-menu class="hidden @3xl:flex">
          <ul ivNavigationMenuList>
            <li ivNavigationMenuItem value="product">
              <button ivNavigationMenuTrigger class="h-11">Product</button>
              <iv-navigation-menu-content>
                <ul class="grid w-lg grid-cols-2 gap-1 p-1">
                  @for (p of products; track p.fragment) {
                    <li>
                      <a ivNavigationMenuLink class="flex h-full flex-col items-start gap-1" routerLink="." [fragment]="p.fragment">
                        <span class="font-medium">{{ p.label }}</span>
                        <span class="text-muted-foreground text-sm">{{ p.text }}</span>
                      </a>
                    </li>
                  }
                </ul>
              </iv-navigation-menu-content>
            </li>
            @for (l of links; track l.fragment) {
              <li ivNavigationMenuItem>
                <a ivNavigationMenuLink [class]="linkClass" routerLink="." [fragment]="l.fragment">{{ l.label }}</a>
              </li>
            }
          </ul>
        </iv-navigation-menu>
        <div class="ml-auto hidden gap-2 @3xl:flex">
          <a ivButton variant="ghost" class="h-11" routerLink="." fragment="sign-in">Sign in</a>
          <a ivButton class="h-11" routerLink="." fragment="start">Start deploying</a>
        </div>
        <button ivButton variant="outline" class="ml-auto h-11 @3xl:hidden" [ivSheetTrigger]="menu">Menu</button>
      </div>
    </header>

    <ng-template #menu>
      <iv-sheet-header><iv-sheet-title>Menu</iv-sheet-title></iv-sheet-header>
      <nav aria-label="Menu" class="flex flex-col gap-4 overflow-y-auto px-4">
        <div>
          <h3 class="text-muted-foreground px-2 text-sm">Product</h3>
          <ul class="flex flex-col">
            @for (p of products; track p.fragment) {
              <li>
                <a class="hover:bg-muted flex min-h-11 flex-col justify-center rounded-md px-2 py-1.5" routerLink="." [fragment]="p.fragment" ivSheetClose>
                  <span class="text-sm font-medium">{{ p.label }}</span>
                  <span class="text-muted-foreground text-xs">{{ p.text }}</span>
                </a>
              </li>
            }
          </ul>
        </div>
        <ul class="flex flex-col border-t pt-4">
          @for (l of links; track l.fragment) {
            <li><a ivButton variant="ghost" class="h-11 w-full justify-start px-2" routerLink="." [fragment]="l.fragment" ivSheetClose>{{ l.label }}</a></li>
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
export class Navbar02 {
  protected readonly products = products
  protected readonly links = links
  protected readonly linkClass = navigationMenuTriggerStyle + ' h-11'
}

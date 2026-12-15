import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvThemeSwitcher } from '@inlaylab/ivorie/theme-switcher';

const LINK = 'text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground inline-flex min-h-11 items-center text-sm';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, IvButton, IvThemeSwitcher],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh flex-col' },
  template: `
    <header class="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-3">
      <a routerLink="/" class="mr-auto inline-flex min-h-11 items-center text-lg font-semibold">Acme</a>
      <nav aria-label="Main" class="order-last flex w-full gap-5 sm:order-none sm:w-auto">
        <a routerLink="/" fragment="pricing" [class]="link">Pricing</a>
        @for (item of nav; track item.path) {
          <a [routerLink]="item.path" routerLinkActive ariaCurrentWhenActive="page" [class]="link">{{ item.label }}</a>
        }
      </nav>
      <!-- Static: a plain link, so the button code stays out of the first load. -->
      @defer (on immediate; hydrate never) {
        <a ivButton routerLink="/waitlist" class="min-h-11">Join the waitlist</a>
      }
    </header>
    <main class="flex-1">
      <router-outlet />
    </main>
    <footer class="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 border-t px-4 py-8">
      <nav aria-label="Legal" class="flex gap-5">
        <a routerLink="/privacy" [class]="link">Privacy</a>
        <a routerLink="/terms" [class]="link">Terms</a>
      </nav>
      <!-- Its code loads when the browser is idle; the server already drew it. -->
      @defer (on immediate; hydrate on idle) {
        <iv-theme-switcher mode="dark" class="max-md:[&_button]:min-h-11" />
      }
    </footer>
  `,
})
export class App {
  protected readonly link = LINK;
  protected readonly nav = [
    { path: '/blog', label: 'Blog' },
    { path: '/changelog', label: 'Changelog' },
    { path: '/contact', label: 'Contact' },
  ];
}

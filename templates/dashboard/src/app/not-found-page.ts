import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IvButton } from '@inlaylab/ivorie/button';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, IvButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="mx-auto max-w-md px-4 py-24">
      <h1 class="cn-font-heading text-2xl font-semibold">Page not found</h1>
      <p class="text-muted-foreground mt-3">The address may be mistyped, or the page has moved.</p>
      <a ivButton routerLink="/" class="mt-6 min-h-11">Go to the overview</a>
    </main>
  `,
})
export default class NotFoundPage {}

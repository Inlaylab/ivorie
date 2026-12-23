import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IvButton } from '@inlaylab/ivorie/button';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, IvButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mx-auto block max-w-2xl px-4 py-24' },
  template: `
    <h1 class="font-heading text-4xl font-semibold">Page not found</h1>
    <p class="text-muted-foreground mt-3">The address may be mistyped, or the page has moved.</p>
    <a ivButton routerLink="/" class="mt-6 min-h-11">Go to the home page</a>
  `,
})
export default class NotFoundPage {}

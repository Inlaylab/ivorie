import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvInput, IvLabel } from '@inlaylab/ivorie/input'
import { pages } from './data'

export const meta = {
  title: 'Not Found 01',
  description: 'A 404 page with a link back to the overview and a search over your pages.',
  category: 'errors',
  tags: ['404', 'search'],
}

/** The 404 page. Replace the data with your routes. */
@Component({
  selector: 'app-not-found-01',
  imports: [IvButton, IvInput, IvLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container/main block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-md flex-col gap-6 py-8">
      <header class="flex flex-col items-start gap-3">
        <h1 class="text-2xl font-semibold">Page not found</h1>
        <p class="text-muted-foreground text-sm">Error 404. The link may be old, or the page moved. Your projects are not affected.</p>
        <a ivButton href="/" class="min-h-11 @lg/main:min-h-0">Back to overview</a>
      </header>
      <form role="search" class="flex flex-col gap-2" (submit)="$event.preventDefault(); openFirst()">
        <label ivLabel for="not-found-01-search">Search pages</label>
        <input #input ivInput type="search" id="not-found-01-search" autocomplete="off" placeholder="Deploys, usage, keys" (input)="query.set(input.value)" />
      </form>
      <ul class="flex flex-col divide-y" aria-label="Pages">
        @for (p of results(); track p.href) {
          <li>
            <a data-result [href]="p.href" class="hover:bg-muted focus-visible:ring-ring/50 flex min-h-11 flex-col rounded-md px-2 py-2 text-sm outline-none focus-visible:ring-[3px]">
              <span class="font-medium">{{ p.label }}</span>
              <span class="text-muted-foreground">{{ p.hint }}</span>
            </a>
          </li>
        }
      </ul>
      <p role="status" class="text-muted-foreground text-sm">{{ results().length ? '' : 'No page matches that search.' }}</p>
    </div>
  `,
})
export class NotFound01 {
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef)
  protected readonly query = signal('')
  protected readonly results = computed(() => {
    const q = this.query().trim().toLowerCase()
    return pages.filter((p) => `${p.label} ${p.hint}`.toLowerCase().includes(q))
  })

  protected openFirst(): void {
    this.host.nativeElement.querySelector<HTMLElement>('[data-result]')?.click()
  }
}

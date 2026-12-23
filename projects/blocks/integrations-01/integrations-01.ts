import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_EMPTY_IMPORTS } from '@inlaylab/ivorie/empty'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IvHeading } from '@inlaylab/ivorie/typography'
import { IntegrationCard } from './components/integration-card'
import { integrations, type Category } from './data'

export const meta = {
  title: 'Integrations 01',
  description: 'A directory of services with search, category and connected filters, and connect buttons.',
  category: 'integrations',
  tags: ['directory', 'search', 'filter'],
}

/** The integrations page. Replace the data and call your API in toggle(). */
@Component({
  selector: 'app-integrations-01',
  imports: [IvButton, IV_EMPTY_IMPORTS, IV_INPUT_IMPORTS, IvHeading, IntegrationCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-10 md:py-14' },
  template: `
    <div class="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 md:px-6">
      <header class="flex flex-col gap-2">
        <h1 ivHeading>Integrations</h1>
        <p class="text-muted-foreground max-w-prose">Connect the tools your team already uses to deploys, alerts and usage.</p>
        <p class="text-sm font-medium" role="status" data-testid="count">{{ connected() }} of {{ items().length }} connected</p>
      </header>
      <div class="flex flex-col gap-3 @3xl:flex-row @3xl:items-center @3xl:justify-between">
        <div class="flex flex-wrap items-center gap-1">
          <div role="group" aria-label="Category" class="flex flex-wrap gap-1">
            @for (c of categories; track c) {
              <button ivButton class="min-h-11" [variant]="category() === c ? 'secondary' : 'ghost'" [attr.aria-pressed]="category() === c" (click)="category.set(c)">{{ c }}</button>
            }
          </div>
          <button ivButton class="min-h-11" [variant]="onlyConnected() ? 'secondary' : 'outline'" [attr.aria-pressed]="onlyConnected()" (click)="onlyConnected.set(!onlyConnected())">Connected only</button>
        </div>
        <input ivInput id="integrations-01-search" type="search" class="min-h-11 @3xl:w-64" aria-label="Search integrations" placeholder="Search integrations" [value]="query()" (input)="query.set($any($event.target).value)" />
      </div>
      @if (shown().length) {
        <div class="grid grid-cols-1 gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
          @for (i of shown(); track i.name) {
            <app-integrations-01-card [item]="i" (toggled)="toggle(i.name)" />
          }
        </div>
      } @else {
        <iv-empty class="border">
          <iv-empty-header>
            <iv-empty-title>No integrations match</iv-empty-title>
            <iv-empty-description>Try another word or filter.</iv-empty-description>
          </iv-empty-header>
          <iv-empty-content>
            <button ivButton variant="outline" (click)="clear()">Clear filters</button>
          </iv-empty-content>
        </iv-empty>
      }
    </div>
  `,
})
export class Integrations01 {
  protected readonly categories: ('All' | Category)[] = ['All', 'Source', 'Alerts', 'Chat', 'Data']
  protected readonly category = signal<'All' | Category>('All')
  protected readonly onlyConnected = signal(false)
  protected readonly query = signal('')
  protected readonly items = signal(integrations)
  protected readonly connected = computed(() => this.items().filter((i) => i.connected).length)
  protected readonly shown = computed(() => {
    const words = this.query().trim().toLowerCase()
    return this.items().filter(
      (i) =>
        (this.category() === 'All' || i.category === this.category()) &&
        (!this.onlyConnected() || i.connected) &&
        `${i.name} ${i.summary}`.toLowerCase().includes(words),
    )
  })

  protected toggle(name: string): void {
    this.items.update((all) => all.map((i) => (i.name === name ? { ...i, connected: !i.connected } : i)))
  }

  protected clear(): void {
    this.category.set('All')
    this.onlyConnected.set(false)
    this.query.set('')
  }
}

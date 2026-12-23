import { ChangeDetectionStrategy, Component, computed, linkedSignal, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_EMPTY_IMPORTS } from '@inlaylab/ivorie/empty'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IvHeading } from '@inlaylab/ivorie/typography'
import { PostCard } from './components/post-card'
import { PAGE, posts, type Category } from './data'

export const meta = {
  title: 'Blog list 01',
  description: 'A blog index with a featured post, category and text filters, an empty state and a show more button.',
  category: 'blog',
  tags: ['posts', 'filter', 'search'],
}

/** The blog index. Replace the data with your posts. */
@Component({
  selector: 'app-blog-list-01',
  imports: [IvButton, IV_EMPTY_IMPORTS, IV_INPUT_IMPORTS, IvHeading, PostCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-10 md:py-14' },
  template: `
    <div class="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 md:px-6">
      <header class="flex flex-col gap-2">
        <h1 ivHeading>Acme blog</h1>
        <p class="text-muted-foreground max-w-prose">How we build the platform, what shipped, and how to use it.</p>
      </header>
      <div class="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
        <div role="group" aria-label="Category" class="flex flex-wrap gap-1">
          @for (c of categories; track c) {
            <button ivButton class="min-h-11" [variant]="category() === c ? 'secondary' : 'ghost'" [attr.aria-pressed]="category() === c" (click)="category.set(c)">{{ c }}</button>
          }
        </div>
        <input ivInput id="blog-list-01-search" type="search" class="min-h-11 @2xl:w-64" aria-label="Search posts" placeholder="Search posts" [value]="query()" (input)="query.set($any($event.target).value)" />
      </div>
      <p class="sr-only" role="status">{{ matches().length }} posts found</p>
      @if (shown().length) {
        <div class="grid grid-cols-1 gap-4 @2xl:grid-cols-3">
          @for (p of shown(); track p.title; let first = $first) {
            <app-blog-list-01-post [post]="p" [featured]="first" [class]="first ? '@2xl:col-span-3' : ''" />
          }
        </div>
      } @else {
        <iv-empty class="border">
          <iv-empty-header>
            <iv-empty-title>No posts match</iv-empty-title>
            <iv-empty-description>Try another word or category.</iv-empty-description>
          </iv-empty-header>
          <iv-empty-content>
            <button ivButton variant="outline" (click)="clear()">Clear filters</button>
          </iv-empty-content>
        </iv-empty>
      }
      @if (matches().length > shown().length) {
        <button ivButton variant="outline" class="min-h-11 self-center" (click)="limit.set(matches().length)">Show more posts</button>
      }
    </div>
  `,
})
export class BlogList01 {
  protected readonly categories: ('All' | Category)[] = ['All', 'Engineering', 'Product', 'Guides']
  protected readonly category = signal<'All' | Category>('All')
  protected readonly query = signal('')
  protected readonly matches = computed(() => {
    const words = this.query().trim().toLowerCase()
    return posts.filter(
      (p) => (this.category() === 'All' || p.category === this.category()) && `${p.title} ${p.summary} ${p.author}`.toLowerCase().includes(words),
    )
  })
  /** A new filter starts at the first page again. */
  protected readonly limit = linkedSignal({ source: () => [this.category(), this.query()], computation: () => PAGE })
  protected readonly shown = computed(() => this.matches().slice(0, this.limit()))

  protected clear(): void {
    this.category.set('All')
    this.query.set('')
  }
}

import { ChangeDetectionStrategy, Component, RESPONSE_INIT, computed, effect, inject, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { IvProse } from '@inlaylab/ivorie/typography';
import { PAGES, POSTS, type Post } from './content.generated';
import NotFoundPage from './not-found-page';

/** One piece of Markdown: a blog post (`slug`, from the URL) or a page (`page`, from the route's data). */
@Component({
  selector: 'app-content-page',
  imports: [DatePipe, IvProse, NotFoundPage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @if (content(); as content) {
      <article class="mx-auto max-w-2xl px-4 py-12">
        <h1 class="font-heading text-4xl font-semibold text-balance">{{ content.title }}</h1>
        @if (post(); as post) {
          <p class="text-muted-foreground mt-3 text-sm"><time [attr.datetime]="post.date">{{ post.date | date: 'd MMMM y' }}</time></p>
        }
        <div ivProse class="mt-8" [innerHTML]="content.html"></div>
      </article>
    } @else {
      <app-not-found-page />
    }
  `,
})
export default class ContentPage {
  readonly slug = input<string>();
  readonly page = input<keyof typeof PAGES>();

  protected readonly post = computed<Post | undefined>(() => POSTS.find((p) => p.slug === this.slug()));
  protected readonly content = computed(() => {
    const page = this.page();
    return page ? PAGES[page] : this.post();
  });

  constructor() {
    const title = inject(Title);
    const meta = inject(Meta);
    // Only the server has a response to set.
    const response = inject(RESPONSE_INIT, { optional: true });
    effect(() => {
      const content = this.content();
      title.setTitle(content ? `${content.title}, Acme` : 'Page not found, Acme');
      const post = this.post();
      if (post) meta.updateTag({ name: 'description', content: post.summary });
      if (!content && response) response.status = 404;
    });
  }
}

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { POSTS } from './content.generated';

@Component({
  selector: 'app-blog-page',
  imports: [DatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mx-auto block max-w-2xl px-4 py-12' },
  template: `
    <h1 class="font-heading text-4xl font-semibold">Blog</h1>
    <ul class="mt-8 divide-y">
      @for (post of posts; track post.slug) {
        <li class="py-6">
          <h2 class="text-xl font-medium"><a [routerLink]="['/blog', post.slug]" class="hover:underline">{{ post.title }}</a></h2>
          <p class="text-muted-foreground mt-2">{{ post.summary }}</p>
          <p class="text-muted-foreground mt-2 text-sm"><time [attr.datetime]="post.date">{{ post.date | date: 'd MMMM y' }}</time></p>
        </li>
      }
    </ul>
  `,
})
export default class BlogPage {
  protected readonly posts = POSTS;
}

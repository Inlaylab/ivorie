import { ChangeDetectionStrategy, Component, ElementRef, inject } from '@angular/core'
import { IV_AVATAR_IMPORTS } from '@inlaylab/ivorie/avatar'
import { IvCopyButton } from '@inlaylab/ivorie/copy-button'
import { IvHeading, IvProse } from '@inlaylab/ivorie/typography'
import { Contents } from './components/contents'
import { post } from './data'

export const meta = {
  title: 'Blog post 01',
  description: 'An article in prose style with an author line, a copy link button and contents that follow the reader.',
  category: 'blog',
  tags: ['article', 'prose', 'contents'],
}

/** One blog post. Replace the data with yours, or put rendered Markdown inside the prose element. */
@Component({
  selector: 'app-blog-post-01',
  imports: [IV_AVATAR_IMPORTS, IvCopyButton, IvHeading, IvProse, Contents],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-10 md:py-14' },
  template: `
    <article class="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 md:px-6">
      <header class="flex flex-col gap-4">
        <a class="text-muted-foreground hover:text-foreground flex min-h-11 w-fit items-center text-sm underline underline-offset-4" [href]="post.backHref">Back to the blog</a>
        <h1 ivHeading class="max-w-3xl">{{ post.title }}</h1>
        <p class="text-muted-foreground max-w-prose text-lg">{{ post.summary }}</p>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span class="flex items-center gap-2">
            <iv-avatar aria-hidden="true"><iv-avatar-fallback>{{ post.initials }}</iv-avatar-fallback></iv-avatar>
            <span><span class="block font-medium">{{ post.author }}</span><span class="text-muted-foreground block">{{ post.role }}</span></span>
          </span>
          <time class="text-muted-foreground" [attr.datetime]="post.date">{{ post.dateLabel }}</time>
          <span class="text-muted-foreground">{{ post.minutes }} min read</span>
          <button ivCopyButton variant="outline" size="sm" class="min-h-11" label="Copy link to this post" copiedLabel="Link copied" [value]="post.url">Copy link</button>
        </div>
      </header>
      <div class="grid grid-cols-1 gap-8 border-t pt-8 @4xl:grid-cols-[minmax(0,1fr)_16rem]">
        <app-blog-post-01-contents class="self-start @4xl:sticky @4xl:top-6 @4xl:order-last" [sections]="post.sections" (picked)="show($event)" />
        <div ivProse class="min-w-0">
          @for (s of post.sections; track s.id) {
            <section tabindex="-1" class="scroll-mt-6 outline-none [&>*+*]:mt-4" [id]="s.id" [attr.aria-labelledby]="s.id + '-title'">
              <h2 [id]="s.id + '-title'">{{ s.title }}</h2>
              @for (p of s.paragraphs; track p) {
                <p>{{ p }}</p>
              }
              @if (s.bullets) {
                <ul>
                  @for (b of s.bullets; track b) {
                    <li>{{ b }}</li>
                  }
                </ul>
              }
              @if (s.code) {
                <pre tabindex="0" [attr.aria-label]="'Code for ' + s.title"><code>{{ s.code }}</code></pre>
              }
            </section>
          }
        </div>
      </div>
    </article>
  `,
})
export class BlogPost01 {
  protected readonly post = post
  private readonly host: HTMLElement = inject(ElementRef).nativeElement

  protected show(id: string): void {
    const section = this.host.querySelector<HTMLElement>('#' + id)
    section?.focus({ preventScroll: true })
    section?.scrollIntoView?.()
  }
}

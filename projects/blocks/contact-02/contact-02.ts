import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IvHeading } from '@inlaylab/ivorie/typography'
import { RequestForm } from './components/request-form'
import { topics, type Topic } from './data'

export const meta = {
  title: 'Contact 02',
  description: 'A centered request form for sales, support or security, with fields and reply time that follow the topic.',
  category: 'contact',
  tags: ['form', 'sales', 'support'],
}

/** The request page. */
@Component({
  selector: 'app-contact-02',
  imports: [IvHeading, RequestForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-10 md:py-14' },
  template: `
    <div class="mx-auto w-full max-w-6xl px-4 md:px-6">
      <div class="mx-auto flex max-w-2xl flex-col gap-8">
        <header class="flex flex-col gap-2">
          <h1 ivHeading>Talk to Acme</h1>
          <p class="text-muted-foreground" role="status" data-testid="reply-time">We reply to {{ current().label.toLowerCase() }} requests within {{ current().reply }}.</p>
        </header>
        <app-contact-02-form (topicChange)="topic.set($event)" />
      </div>
    </div>
  `,
})
export class Contact02 {
  protected readonly topic = signal<Topic>('sales')
  protected readonly current = computed(() => topics.find((t) => t.value === this.topic())!)
}

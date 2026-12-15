import { ChangeDetectionStrategy, Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IvHeading } from '@inlaylab/ivorie/typography'
import { ContactForm } from './components/contact-form'

export const meta = {
  title: 'Contact 01',
  description: 'A contact page with other ways to reach the team beside a validated message form and its sent state.',
  category: 'contact',
  tags: ['form', 'support'],
}

/** The contact page. */
@Component({
  selector: 'app-contact-01',
  imports: [IvHeading, ContactForm, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-10 md:py-14' },
  template: `
    <div class="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 md:px-6 @3xl:grid-cols-2">
      <div class="flex flex-col gap-6">
        <header class="flex flex-col gap-2">
          <h1 ivHeading>Contact us</h1>
          <p class="text-muted-foreground max-w-prose">Ask about your account, billing or a deploy that went wrong. A person reads every message.</p>
        </header>
        <dl class="flex flex-col gap-4 text-sm">
          @for (c of channels; track c.name) {
            <div class="border-l-2 pl-4">
              <dt class="font-medium">{{ c.name }}</dt>
              <dd><a class="inline-flex min-h-11 items-center underline underline-offset-4" [href]="c.href">{{ c.label }}</a></dd>
              <dd class="text-muted-foreground">{{ c.note }}</dd>
            </div>
          }
        </dl>
      </div>
      <app-contact-01-form />
    </div>
  `,
})
export class Contact01 {
  protected readonly channels = [
    { name: 'Support', label: 'support@acme.example', href: 'mailto:support@acme.example', note: 'Monday to Friday, replies within one working day.' },
    { name: 'Security', label: 'security@acme.example', href: 'mailto:security@acme.example', note: 'Report a vulnerability. Replies within 24 hours.' },
    { name: 'Outages', label: 'status.acme.example', href: 'https://status.acme.example', note: 'Check the status page first during an incident.' },
  ]
}

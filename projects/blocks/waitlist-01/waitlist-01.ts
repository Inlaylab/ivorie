import { ChangeDetectionStrategy, Component } from '@angular/core'
import { IvHeading } from '@inlaylab/ivorie/typography'
import { JoinForm } from './components/join-form'
import { included, perWeek, waiting } from './data'

export const meta = {
  title: 'Waitlist 01',
  description: 'A beta waitlist with a validated sign up, the place in line, an invite link and what the beta includes.',
  category: 'waitlist',
  tags: ['form', 'signup', 'beta'],
}

/** The waitlist page. */
@Component({
  selector: 'app-waitlist-01',
  imports: [IvHeading, JoinForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-10 md:py-14' },
  template: `
    <div class="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 md:px-6 @3xl:grid-cols-2">
      <div class="flex flex-col gap-6">
        <header class="flex flex-col gap-2">
          <h1 ivHeading>Join the Acme Agents beta</h1>
          <p class="text-muted-foreground max-w-prose">{{ waiting }} people are waiting. We invite {{ perWeek }} each week.</p>
        </header>
        <app-waitlist-01-form />
      </div>
      <section aria-labelledby="waitlist-01-included" class="flex flex-col gap-4 self-start rounded-xl border p-6">
        <h2 id="waitlist-01-included" class="font-heading text-lg font-semibold">In the beta</h2>
        <ul class="flex flex-col gap-4">
          @for (i of included; track i.title) {
            <li class="border-l-2 pl-4 text-sm">
              <h3 class="font-medium">{{ i.title }}</h3>
              <p class="text-muted-foreground">{{ i.text }}</p>
            </li>
          }
        </ul>
      </section>
    </div>
  `,
})
export class Waitlist01 {
  protected readonly waiting = waiting.toLocaleString('en-US')
  protected readonly perWeek = perWeek
  protected readonly included = included
}

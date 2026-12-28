import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IvAccordion, IvAccordionContent, IvAccordionItem, IvAccordionTrigger } from '@inlaylab/ivorie/accordion';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvLightField } from '@inlaylab/ivorie/light-field';

@Component({
  selector: 'app-home-page',
  // One by one, not the IV_ACCORDION_IMPORTS array: the compiler can only load single classes late.
  imports: [RouterLink, IvAccordion, IvAccordionContent, IvAccordionItem, IvAccordionTrigger, IvButton, IvLightField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mx-auto flex max-w-5xl flex-col gap-24 px-4 pt-4 pb-24' },
  template: `
    <!-- The server draws the light as a still picture; the shader loads when the browser is idle. -->
    @defer (on immediate; hydrate on idle) {
      <iv-light-field class="grid items-center gap-6 rounded-3xl border p-4 sm:p-12 lg:grid-cols-2">
        <div class="bg-card text-card-foreground rounded-2xl border p-6 sm:p-8">
          <h1 class="font-heading text-4xl font-semibold text-balance sm:text-5xl">Ship every pull request to its own environment</h1>
          <p class="text-muted-foreground mt-4 text-lg">Acme builds your services on each push, runs them with their own database and puts the address on the pull request.</p>
          <div class="mt-6 flex flex-wrap gap-3">
            <a ivButton size="lg" routerLink="/waitlist" class="min-h-11">Join the waitlist</a>
            <a ivButton size="lg" variant="outline" routerLink="/blog/preview-environments" class="min-h-11">See how previews work</a>
          </div>
        </div>
        <!-- The product beside the pitch: what a pull request gets. -->
        <figure data-testid="hero-product" class="bg-card text-card-foreground rounded-2xl border p-6 text-sm">
          <div class="flex items-center justify-between gap-3 border-b pb-3">
            <span class="min-w-0 truncate font-medium">#482 Add invoice export</span>
            <span class="bg-muted shrink-0 rounded-full px-2 py-0.5">Open</span>
          </div>
          <div class="mt-4 flex gap-3">
            <span aria-hidden="true" class="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-full font-semibold">A</span>
            <div class="min-w-0">
              <p><span class="font-medium">Acme</span>&ngsp;<span class="text-muted-foreground">commented</span></p>
              <p class="mt-2">The preview is ready.</p>
              <p class="mt-1 truncate font-mono">pr-482.preview.acme.dev</p>
              <ul class="text-muted-foreground mt-3 flex flex-col gap-1">
                <li>Built in 48 seconds</li>
                <li>Database copied from staging</li>
                <li>Stops when the pull request closes</li>
              </ul>
            </div>
          </div>
          <figcaption class="text-muted-foreground mt-4 border-t pt-3">Sample pull request. Show your own product here.</figcaption>
        </figure>
      </iv-light-field>
    }

    <section aria-labelledby="logos">
      <h2 id="logos" class="sr-only">Customers</h2>
      <ul class="text-muted-foreground flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-xl font-semibold">
        @for (name of logos; track name) {
          <li>{{ name }}</li>
        }
      </ul>
      <p class="text-muted-foreground mt-3 text-sm">Sample company names. Replace them with your customers' logos.</p>
    </section>

    <section aria-labelledby="features">
      <h2 id="features" class="font-heading text-3xl font-semibold">What you get</h2>
      <ul class="mt-6 grid gap-4 sm:grid-cols-3">
        @for (feature of features; track feature.title) {
          <li class="bg-card rounded-2xl border p-6">
            <h3 class="font-medium">{{ feature.title }}</h3>
            <p class="text-muted-foreground mt-2 text-sm">{{ feature.text }}</p>
          </li>
        }
      </ul>
    </section>

    <section aria-labelledby="how">
      <h2 id="how" class="font-heading text-3xl font-semibold">How it works</h2>
      <ol class="mt-6 grid gap-6 sm:grid-cols-3">
        @for (step of steps; track step.title) {
          <li class="border-t pt-4">
            <h3 class="font-medium">{{ $index + 1 }}. {{ step.title }}</h3>
            <p class="text-muted-foreground mt-2 text-sm">{{ step.text }}</p>
          </li>
        }
      </ol>
    </section>

    <!-- Static: these buttons are plain links, so their code stays out of the first load. -->
    <section id="pricing" aria-labelledby="plans" class="scroll-mt-4">
      <h2 id="plans" class="font-heading text-3xl font-semibold">Pricing</h2>
      @defer (on immediate; hydrate never) {
      <ul class="mt-6 grid gap-4 sm:grid-cols-3">
        @for (plan of plans; track plan.name) {
          <li class="bg-card flex flex-col gap-4 rounded-2xl border p-6">
            <h3 class="font-medium">{{ plan.name }}</h3>
            <p><span class="text-3xl font-semibold tabular-nums">{{ plan.price }}</span>&ngsp;<span class="text-muted-foreground text-sm">{{ plan.per }}</span></p>
            <ul class="text-muted-foreground flex-1 list-disc pl-5 text-sm leading-6">
              @for (line of plan.includes; track line) {
                <li>{{ line }}</li>
              }
            </ul>
            <a ivButton variant="outline" routerLink="/waitlist" class="min-h-11">Choose {{ plan.name }}</a>
          </li>
        }
      </ul>
      }
    </section>

    <section aria-labelledby="quotes">
      <h2 id="quotes" class="font-heading text-3xl font-semibold">What teams say</h2>
      <p class="text-muted-foreground mt-2 text-sm">Sample quotes. Nobody said these: replace them with words from your customers.</p>
      <ul class="mt-6 grid gap-4 sm:grid-cols-2">
        @for (quote of quotes; track quote.who) {
          <li class="bg-card rounded-2xl border p-6">
            <figure>
              <blockquote>{{ quote.text }}</blockquote>
              <figcaption class="text-muted-foreground mt-3 text-sm">{{ quote.who }}</figcaption>
            </figure>
          </li>
        }
      </ul>
    </section>

    <section aria-labelledby="faq">
      <h2 id="faq" class="font-heading text-3xl font-semibold">Questions</h2>
      @defer (on immediate; hydrate on viewport) {
        <iv-accordion class="mt-4 max-w-2xl">
          @for (item of faq; track item.question) {
            <iv-accordion-item [value]="item.question">
              <iv-accordion-trigger>{{ item.question }}</iv-accordion-trigger>
              <iv-accordion-content>{{ item.answer }}</iv-accordion-content>
            </iv-accordion-item>
          }
        </iv-accordion>
      }
    </section>
  `,
})
export default class HomePage {
  protected readonly logos = ['Northwind', 'Globex', 'Initech', 'Umbrella', 'Hooli'];
  protected readonly features = [
    { title: 'Preview environments', text: 'Each pull request gets a running copy with its own database. It sleeps when nobody uses it.' },
    { title: 'Rollback without a rebuild', text: 'Every release keeps its image. Going back moves traffic and takes seconds.' },
    { title: 'Logs by request', text: 'One id follows a request across your services, so you read its path in order.' },
  ];
  protected readonly steps = [
    { title: 'Connect a repository', text: 'Add one file that names your services and how to start them.' },
    { title: 'Push', text: 'Acme builds the commit and tells you the first line that failed, if one did.' },
    { title: 'Merge', text: 'The release goes out region by region and stops if errors rise.' },
  ];
  protected readonly plans = [
    { name: 'Hobby', price: '$0', per: 'a month', includes: ['1 project', '100 build minutes', 'Logs kept for 1 day'] },
    { name: 'Team', price: '$20', per: 'a user a month', includes: ['Unlimited projects', '3,000 build minutes', 'Logs kept for 30 days'] },
    { name: 'Business', price: '$60', per: 'a user a month', includes: ['Single sign-on', '10,000 build minutes', 'Logs kept for 90 days'] },
  ];
  protected readonly quotes = [
    { text: 'Our reviewers now click through the change before they approve it.', who: 'Sample person, engineering lead' },
    { text: 'The last bad release was gone before the second alert arrived.', who: 'Sample person, platform engineer' },
  ];
  protected readonly faq = [
    { question: 'Which languages can I deploy?', answer: 'Anything that builds into a container. Node, Python, Go, Java and Ruby build with no Dockerfile.' },
    { question: 'Where does my code run?', answer: 'In the region you pick for the project. You can add regions later.' },
    { question: 'Can I leave?', answer: 'Yes. Your services are ordinary containers and your databases export with their own tools.' },
  ];
}

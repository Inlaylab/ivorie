import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IvLightField } from '@inlaylab/ivorie/light-field'
import { IvMeter } from '@inlaylab/ivorie/meter'
import { answers, request, spend } from './data'

export const meta = {
  title: 'Hero 04',
  description: 'A hero on a light field, with solid cards: the copy, an agent that waits for approval and the spend this month.',
  category: 'hero',
  tags: ['marketing', 'landing', 'light-field', 'agents'],
}

/** The hero on light. It takes one WebGL context, so use no other shader part on the same page. */
@Component({
  selector: 'app-hero-04',
  imports: [IvButton, IV_CARD_IMPORTS, IvLightField, IvMeter, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full' },
  template: `
    <iv-light-field>
      <section class="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-4 px-4 py-16 md:px-6 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @4xl:py-24">
        <iv-card class="h-full justify-center">
          <iv-card-content class="flex flex-col items-start gap-6 py-4 @2xl:px-8">
            <h1 class="cn-font-heading text-4xl font-semibold tracking-tight text-balance @3xl:text-5xl">Agents that ask before they act</h1>
            <p class="text-muted-foreground max-w-prose text-lg">
              Acme agents watch your releases and your bill. They tell you what they saw, and wait for your answer before they change production.
            </p>
            <div class="flex flex-wrap gap-3">
              <a ivButton class="h-11 px-5" routerLink="." fragment="start">Start deploying</a>
              <a ivButton variant="outline" class="h-11 px-5" routerLink="." fragment="agents">How agents work</a>
            </div>
          </iv-card-content>
        </iv-card>

        <div class="flex flex-col gap-4">
          <iv-card>
            <iv-card-header>
              <iv-card-title><h2>{{ request.title }}</h2></iv-card-title>
              <iv-card-description>{{ request.agent }}</iv-card-description>
            </iv-card-header>
            <iv-card-content class="flex flex-col gap-3">
              <p>{{ request.reason }}</p>
              <div class="flex gap-2">
                <button ivButton class="h-11 flex-1" [variant]="answer() === 'approved' ? 'default' : 'outline'" [attr.aria-pressed]="answer() === 'approved'" (click)="answer.set('approved')">Approve</button>
                <button ivButton class="h-11 flex-1" [variant]="answer() === 'held' ? 'default' : 'outline'" [attr.aria-pressed]="answer() === 'held'" (click)="answer.set('held')">Hold</button>
              </div>
              <p class="text-muted-foreground" role="status" data-testid="decision">{{ answers[answer()] }}</p>
            </iv-card-content>
          </iv-card>
          <iv-card>
            <iv-card-content>
              <iv-meter label="Spend this month" [value]="spend.used" [max]="spend.limit" [valueText]="'$' + spend.used + ' of $' + spend.limit" />
            </iv-card-content>
          </iv-card>
        </div>
      </section>
    </iv-light-field>
  `,
})
export class Hero04 {
  protected readonly request = request
  protected readonly answers = answers
  protected readonly spend = spend
  protected readonly answer = signal<keyof typeof answers>('waiting')
}

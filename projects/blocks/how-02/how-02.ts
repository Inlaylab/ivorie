import { ChangeDetectionStrategy, Component } from '@angular/core'
import { IV_TIMELINE_IMPORTS } from '@inlaylab/ivorie/timeline'
import { stages } from './data'

export const meta = {
  title: 'How 02',
  description: 'What happens after a push: a numbered timeline with the time each stage takes and the total.',
  category: 'how-it-works',
  tags: ['marketing', 'steps', 'timeline'],
}

/** The stages of one deploy, in order. Replace `stages` with your own. */
@Component({
  selector: 'app-how-02',
  imports: [IV_TIMELINE_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full py-12 md:py-16' },
  template: `
    <div class="mx-auto max-w-6xl px-4 md:px-6">
      <div class="grid grid-cols-1 gap-8 @3xl:grid-cols-[1fr_1.4fr] @3xl:gap-12">
        <header class="flex flex-col gap-2">
          <h2 class="cn-font-heading text-2xl font-semibold tracking-tight @2xl:text-3xl">What happens after you push</h2>
          <p class="text-muted-foreground max-w-prose">Five stages, in this order. You can follow each one live.</p>
          <p class="text-sm" data-testid="total">This sample deploy took {{ total }} from push to live.</p>
        </header>
        <ol ivTimeline>
          @for (s of stages; track s.title; let i = $index) {
            <li ivTimelineItem>
              <span ivTimelineMarker class="font-mono text-xs tabular-nums">{{ i + 1 }}</span>
              <div class="flex items-baseline justify-between gap-3">
                <h3 ivTimelineTitle>{{ s.title }}</h3>
                <span class="text-muted-foreground font-mono text-sm tabular-nums">{{ s.seconds }} s</span>
              </div>
              <p ivTimelineDescription>{{ s.text }}</p>
            </li>
          }
        </ol>
      </div>
    </div>
  `,
})
export class How02 {
  protected readonly stages = stages
  private readonly seconds = stages.reduce((sum, s) => sum + s.seconds, 0)
  protected readonly total = `${Math.floor(this.seconds / 60)} min ${this.seconds % 60} s`
}

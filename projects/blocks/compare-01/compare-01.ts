import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IvResponse } from '@inlaylab/ivorie/response'
import { IvStatus, IvStatusValue } from '@inlaylab/ivorie/status'
import { IvSwitch } from '@inlaylab/ivorie/switch'
import { Model, defaultPrompt, models } from './data'

export const meta = {
  title: 'Compare 01',
  description: 'A model playground: one prompt, two or three model columns with streaming replies, tokens, time and cost, Stop and Retry.',
  category: 'ai',
  tags: ['playground', 'models', 'streaming'],
}

const TICK = 100

interface Run {
  status: 'running' | 'done' | 'stopped'
  elapsed: number
  /** Characters of the reply so far. */
  chars: number
  inputTokens: number
}

const STATES: Record<Run['status'] | 'idle', { label: string; dot: IvStatusValue }> = {
  idle: { label: 'Not run', dot: 'off' },
  running: { label: 'Writing', dot: 'busy' },
  done: { label: 'Done', dot: 'ok' },
  stopped: { label: 'Stopped', dot: 'warn' },
}

// shortcut: about 4 characters a token, use the counts your API returns.
const tokens = (chars: number) => Math.ceil(chars / 4)

/** The page. `tick()` stands in for your model's stream: no request leaves the browser. */
@Component({
  selector: 'app-compare-01',
  imports: [IvButton, IV_CARD_IMPORTS, IV_INPUT_IMPORTS, IvResponse, IvStatus, IvSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container/main block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-6xl flex-col gap-4">
      <header>
        <h1 class="text-xl font-semibold">Compare models</h1>
        <p class="text-muted-foreground text-sm">Send one prompt to several models. The replies here are samples.</p>
      </header>

      <form class="flex flex-col gap-3" (submit)="$event.preventDefault(); runAll()">
        <label ivLabel for="compare-01-prompt">Prompt</label>
        <textarea ivTextarea id="compare-01-prompt" rows="3" [value]="prompt()" (input)="prompt.set($any($event.target).value)"></textarea>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex min-h-11 items-center gap-2">
            <iv-switch id="compare-01-deep" [checked]="deep()" (checkedChange)="setDeep($event)" />
            <label ivLabel for="compare-01-deep">Add Deep as a third column</label>
          </div>
          <div class="flex gap-2">
            @if (busy()) {
              <button ivButton type="button" variant="outline" class="pointer-coarse:h-11" (click)="stopAll()">Stop all</button>
            }
            <button ivButton type="submit" class="pointer-coarse:h-11" [disabled]="!prompt().trim()">Run</button>
          </div>
        </div>
      </form>

      <p class="sr-only" role="status">{{ announcement() }}</p>

      <div class="grid grid-cols-1 gap-4 @2xl/main:grid-cols-2" [class]="deep() ? '@4xl/main:grid-cols-3' : ''">
        @for (c of columns(); track c.model.id) {
          <iv-card data-testid="column" role="region" [attr.aria-label]="c.model.name" class="min-w-0">
            <iv-card-header>
              <iv-card-title><h2>{{ c.model.name }}</h2></iv-card-title>
              <iv-card-description><iv-status [status]="c.state.dot">{{ c.state.label }}</iv-status></iv-card-description>
              <iv-card-action>
                @if (c.run?.status === 'running') {
                  <button ivButton type="button" variant="outline" size="sm" class="pointer-coarse:h-11" (click)="stop(c.model.id)">Stop</button>
                } @else if (c.run) {
                  <button ivButton type="button" variant="outline" size="sm" class="pointer-coarse:h-11" (click)="start(c.model, c.run.inputTokens)">Retry</button>
                }
              </iv-card-action>
            </iv-card-header>
            <iv-card-content class="flex-1">
              @if (c.run) {
                <iv-response [content]="c.text" [streaming]="c.run.status === 'running'" />
              } @else {
                <p class="text-muted-foreground text-sm">Press Run to see a reply.</p>
              }
            </iv-card-content>
            <iv-card-footer>
              <dl class="grid w-full grid-cols-3 gap-2 text-sm">
                <div>
                  <dt class="text-muted-foreground text-xs">Tokens</dt>
                  <dd class="tabular-nums" data-testid="tokens">{{ c.tokens }}</dd>
                </div>
                <div>
                  <dt class="text-muted-foreground text-xs">Time</dt>
                  <dd class="tabular-nums" data-testid="time">{{ c.time }}</dd>
                </div>
                <div>
                  <dt class="text-muted-foreground text-xs">Cost</dt>
                  <dd class="tabular-nums" data-testid="cost">{{ c.cost }}</dd>
                </div>
              </dl>
            </iv-card-footer>
          </iv-card>
        }
      </div>
    </div>
  `,
})
export class Compare01 {
  protected readonly prompt = signal(defaultPrompt)
  protected readonly deep = signal(false)
  private readonly runs = signal<Record<string, Run | undefined>>({})
  private timer: ReturnType<typeof setInterval> | undefined

  private readonly shown = computed(() => models.filter((m) => m.id !== 'deep' || this.deep()))

  protected readonly columns = computed(() =>
    this.shown().map((model) => {
      const run = this.runs()[model.id]
      const out = tokens(run?.chars ?? 0)
      return {
        model,
        run,
        state: STATES[run?.status ?? 'idle'],
        text: model.reply.slice(0, run?.chars ?? 0),
        tokens: run ? `${run.inputTokens} in, ${out} out` : '0',
        time: run ? `${(run.elapsed / 1000).toFixed(1)} s` : '0.0 s',
        cost: `$${run ? ((run.inputTokens * model.inputPrice + out * model.outputPrice) / 1_000_000).toFixed(5) : '0.00000'}`,
      }
    }),
  )

  protected readonly busy = computed(() => this.columns().some((c) => c.run?.status === 'running'))
  /** Read out once a column ends, not on every chunk. */
  protected readonly announcement = computed(() =>
    this.columns()
      .filter((c) => c.run && c.run.status !== 'running')
      .map((c) => `${c.model.name}: ${c.state.label}.`)
      .join(' '),
  )

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer))
  }

  protected runAll(): void {
    const input = tokens(this.prompt().trim().length)
    if (input) for (const model of this.shown()) this.start(model, input)
  }

  protected start(model: Model, inputTokens: number): void {
    this.set(model.id, { status: 'running', elapsed: 0, chars: 0, inputTokens })
    this.timer ??= setInterval(() => this.tick(), TICK)
  }

  protected stop(id: string): void {
    const run = this.runs()[id]
    if (run?.status === 'running') this.set(id, { ...run, status: 'stopped' })
    this.rest()
  }

  protected stopAll(): void {
    for (const model of this.shown()) this.stop(model.id)
  }

  protected setDeep(on: boolean): void {
    if (!on) this.set('deep', undefined)
    this.deep.set(on)
    this.rest()
  }

  private tick(): void {
    for (const model of models) {
      const run = this.runs()[model.id]
      if (run?.status !== 'running') continue
      const elapsed = run.elapsed + TICK
      const chars = elapsed > model.firstTokenMs ? Math.min(model.reply.length, run.chars + model.speed) : 0
      this.set(model.id, { ...run, elapsed, chars, status: chars === model.reply.length ? 'done' : 'running' })
    }
    this.rest()
  }

  private set(id: string, run: Run | undefined): void {
    this.runs.update((runs) => ({ ...runs, [id]: run }))
  }

  /** Stops the clock when nothing runs. */
  private rest(): void {
    if (Object.values(this.runs()).some((r) => r?.status === 'running')) return
    clearInterval(this.timer)
    this.timer = undefined
  }
}

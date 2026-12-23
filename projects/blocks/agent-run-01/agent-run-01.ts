import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IvBadge } from '@inlaylab/ivorie/badge'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_DESCRIPTION_LIST_IMPORTS } from '@inlaylab/ivorie/description-list'
import { IvFlow } from '@inlaylab/ivorie/flow'
import { IvJsonViewer } from '@inlaylab/ivorie/json-viewer'
import { IvTraceWaterfall } from '@inlaylab/ivorie/trace-waterfall'
import { edges, payloads, run, spans, steps } from './data'

export const meta = {
  title: 'Agent run 01',
  description: 'One agent run: the graph of its steps, a waterfall of timed spans, and the input and output of the selected span.',
  category: 'ai',
  tags: ['agent', 'trace', 'flow'],
}

const byId = new Map(spans.map((s) => [s.id, s]))

/** The span and its parents, nearest first. */
function path(id: string): string[] {
  const parent = byId.get(id)?.parentId
  return parent ? [id, ...path(parent)] : [id]
}

/** The page. Replace the data with one trace from your agent. */
@Component({
  selector: 'app-agent-run-01',
  imports: [IvBadge, IV_CARD_IMPORTS, IV_DESCRIPTION_LIST_IMPORTS, IvFlow, IvJsonViewer, IvTraceWaterfall],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container/main block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-6xl flex-col gap-4">
      <header class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl font-semibold">{{ title }}</h1>
          <p class="text-muted-foreground text-sm">{{ summary }}</p>
        </div>
        <iv-badge variant="secondary">Succeeded</iv-badge>
      </header>

      <div class="grid grid-cols-1 items-start gap-4 @4xl/main:grid-cols-[minmax(0,1fr)_22rem]">
        <div class="flex min-w-0 flex-col gap-4">
          <iv-card>
            <iv-card-header>
              <iv-card-title><h2>Steps</h2></iv-card-title>
              <iv-card-description>Select a step to find it in the trace.</iv-card-description>
            </iv-card-header>
            <iv-card-content>
              <iv-flow class="h-[30rem]" aria-label="Steps of the run" [(nodes)]="nodes" [edges]="edges">
                <ng-template let-node>
                  <button
                    type="button"
                    class="cn-flow-node flex w-48 cursor-pointer flex-col text-left"
                    [class.ring-2]="step() === node.id"
                    [class.ring-ring]="step() === node.id"
                    [attr.data-step]="node.id"
                    [attr.aria-pressed]="step() === node.id"
                    (click)="select(node.id)"
                  >
                    <span class="cn-flow-node-title truncate">{{ node.label }}</span>
                    <span class="cn-flow-node-description">{{ seconds(node.id) }}</span>
                  </button>
                </ng-template>
              </iv-flow>
            </iv-card-content>
          </iv-card>

          <iv-card>
            <iv-card-header>
              <iv-card-title><h2>Trace</h2></iv-card-title>
              <iv-card-description>Every span on one time axis.</iv-card-description>
            </iv-card-header>
            <iv-card-content>
              <iv-trace-waterfall label="Spans of the run" [spans]="spans" [selected]="selected()" (selectedChange)="selected.set($event ?? 'run')" [(collapsed)]="collapsed" />
            </iv-card-content>
          </iv-card>
        </div>

        <iv-card class="min-w-0" data-testid="detail">
          <iv-card-header>
            <iv-card-title><h2>{{ span().name }}</h2></iv-card-title>
            <iv-card-description>{{ span().status === 'error' ? 'Failed' : 'Succeeded' }}</iv-card-description>
          </iv-card-header>
          <iv-card-content class="flex flex-col gap-4">
            <dl ivDescriptionList>
              @for (item of facts(); track item.term) {
                <div ivDescriptionItem>
                  <dt ivDescriptionTerm>{{ item.term }}</dt>
                  <dd ivDescriptionDetails class="tabular-nums">{{ item.value }}</dd>
                </div>
              }
            </dl>
            <iv-json-viewer label="Input and output" copyLabel="Copy input and output" expandDepth="3" [value]="payload()" />
          </iv-card-content>
        </iv-card>
      </div>
    </div>
  `,
})
export class AgentRun01 {
  protected readonly title = run.title
  protected readonly summary = run.summary
  protected readonly spans = spans
  protected readonly edges = edges
  /** Moving a node writes its place here. */
  protected readonly nodes = signal(steps)
  protected readonly selected = signal('run')
  protected readonly collapsed = signal<readonly string[]>([])

  protected readonly span = computed(() => byId.get(this.selected())!)
  /** The step that holds the selected span. */
  protected readonly step = computed(() => path(this.selected()).find((id) => steps.some((s) => s.id === id)))
  protected readonly payload = computed(() => payloads[this.selected()])
  protected readonly facts = computed(() => {
    const { kind, duration, tokens, cost } = this.span()
    return [
      { term: 'Kind', value: kind },
      { term: 'Time', value: `${(duration / 1000).toFixed(2)} s` },
      ...(tokens === undefined ? [] : [{ term: 'Tokens', value: tokens.toLocaleString('en-US') }]),
      ...(cost === undefined ? [] : [{ term: 'Cost', value: `$${cost.toFixed(4)}` }]),
    ]
  })

  protected seconds(id: string): string {
    return `${(byId.get(id)!.duration / 1000).toFixed(1)} s`
  }

  /** Selects a step's span and opens the parents that hide it. */
  protected select(id: string): void {
    const parents = new Set(path(id).slice(1))
    this.collapsed.update((closed) => closed.filter((c) => !parents.has(c)))
    this.selected.set(id)
  }
}

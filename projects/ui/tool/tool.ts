import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core'
import { IvBadge } from '@inlaylab/ivorie/badge'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_COLLAPSIBLE_IMPORTS } from '@inlaylab/ivorie/collapsible'
import { cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'

export type IvToolStatus = 'approval' | 'running' | 'done' | 'error' | 'denied'
export type IvToolKind = 'generic' | 'terminal' | 'diff' | 'search'

/** One row of a `search` result. */
export interface IvToolSearchResult {
  title: string
  url: string
  snippet?: string
}

const STATUS: Record<IvToolStatus, string> = {
  approval: 'Needs approval',
  running: 'Running',
  done: 'Done',
  error: 'Failed',
  denied: 'Denied',
}

const text = (value: unknown): string =>
  value === undefined || value === null ? '' : typeof value === 'string' ? value : JSON.stringify(value, null, 2)

/** Tint of an added or removed line in a `diff` output. */
const DIFF_LINE: Record<string, string> = { '+': 'min-w-max bg-emerald-500/12', '-': 'min-w-max bg-destructive/10' }

/**
 * One tool call of an agent: its name, status, input and output. With status `approval` it opens and asks;
 * the app runs the call on `approve` and sets the next status.
 */
@Component({
  selector: 'iv-tool',
  imports: [...IV_COLLAPSIBLE_IMPORTS, IvBadge, IvButton, IvIcon],
  host: { 'data-slot': 'tool', '[attr.data-status]': 'status()', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-collapsible [(open)]="open">
      <button ivCollapsibleTrigger class="flex min-h-6 w-full cursor-pointer items-center gap-2 text-left">
        <svg ivIcon="chevron-right" class="text-muted-foreground size-4 shrink-0 transition-transform" [class.rotate-90]="open()"></svg>
        <span data-slot="tool-name" class="min-w-0 truncate font-mono text-xs font-medium">{{ name() }}</span>
        <iv-badge [variant]="status() === 'error' ? 'destructive' : 'secondary'" class="ml-auto shrink-0">{{ statusText() }}</iv-badge>
      </button>
      <iv-collapsible-content>
        <div class="flex flex-col gap-2 pt-3">
          @if (kind() === 'terminal') {
            <pre data-slot="tool-output" tabindex="0" class="cn-tool-pre overflow-auto">{{ terminal() }}</pre>
          } @else {
            @if (inputText()) {
              <pre data-slot="tool-input" tabindex="0" class="cn-tool-pre overflow-auto">{{ inputText() }}</pre>
            }
            @if (kind() === 'diff' && outputText()) {
              <pre data-slot="tool-output" tabindex="0" class="cn-tool-pre overflow-auto">@for (line of diff(); track $index) {<span class="block" [class]="line.class">{{ line.text || ' ' }}</span>}</pre>
            } @else if (kind() === 'search' && results().length) {
              <ul data-slot="tool-output" class="flex flex-col gap-2">
                @for (row of results(); track $index) {
                  <li>
                    <a [href]="row.url" target="_blank" rel="noreferrer" class="font-medium underline-offset-4 hover:underline">{{ row.title }}</a>
                    @if (row.snippet) {
                      <p class="text-muted-foreground text-xs">{{ row.snippet }}</p>
                    }
                  </li>
                }
              </ul>
            } @else if (outputText()) {
              <pre data-slot="tool-output" tabindex="0" class="cn-tool-pre overflow-auto">{{ outputText() }}</pre>
            }
          }
          @if (status() === 'approval') {
            <div data-slot="tool-approval" class="flex justify-end gap-2">
              <button ivButton type="button" variant="outline" size="sm" (click)="deny.emit()">Deny</button>
              <button ivButton type="button" size="sm" (click)="approve.emit()">Approve</button>
            </div>
          }
        </div>
      </iv-collapsible-content>
    </iv-collapsible>
  `,
})
export class IvTool {
  readonly name = input.required<string>()
  readonly status = input<IvToolStatus>('done')
  readonly kind = input<IvToolKind>('generic')
  /** The call's input. For `terminal`, the command (a string, or `{ command }`). */
  readonly args = input<unknown>()
  /** The call's output. For `diff`, a unified diff; for `search`, `IvToolSearchResult[]`. */
  readonly result = input<unknown>()
  readonly class = input('')

  readonly approve = output<void>()
  readonly deny = output<void>()

  /** Opens when it needs approval; a click wins until the status changes. */
  protected readonly open = linkedSignal(() => this.status() === 'approval')
  protected readonly statusText = computed(() => STATUS[this.status()])
  protected readonly inputText = computed(() => text(this.args()))
  protected readonly outputText = computed(() => text(this.result()))
  protected readonly terminal = computed(() => {
    const args = this.args()
    const command = text((args as { command?: unknown } | null | undefined)?.command ?? args)
    return [`$ ${command}`, this.outputText()].filter(Boolean).join('\n')
  })
  protected readonly diff = computed(() =>
    this.outputText()
      .replace(/\n$/, '')
      .split('\n')
      .map((line) => ({ text: line, class: DIFF_LINE[line.charAt(0)] ?? '' })),
  )
  protected readonly results = computed(() => (Array.isArray(this.result()) ? (this.result() as IvToolSearchResult[]) : []))
  protected readonly classes = computed(() => cn('cn-tool block w-full min-w-0 text-sm', this.class()))
}

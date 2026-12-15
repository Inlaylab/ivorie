import { ChangeDetectionStrategy, Component, DOCUMENT, DestroyRef, ElementRef, afterNextRender, computed, inject, model, signal } from '@angular/core';
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_SUGGESTIONS_IMPORTS } from '@inlaylab/ivorie/suggestions';
import { IvTool, type IvToolStatus } from '@inlaylab/ivorie/tool';
import { AGENT_RUNS, type AgentRun } from './home-agent-runs';

/** Time between two calls of a run. */
const STEP_MS = 800;

/**
 * The agent run: a replay of an agent building a screen with the MCP server. The page owns the run, so the
 * hero's window shows the screen it builds. It renders finished, so it reads without scripts and with
 * reduced motion; in view it plays once.
 */
@Component({
  selector: 'docs-home-agent',
  imports: [IV_BUBBLE_IMPORTS, IvButton, IV_SUGGESTIONS_IMPORTS, IvTool],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
      <!-- Phones: requests and tool rows grow to 44px targets. -->
      <section aria-labelledby="agent-title" class="flex min-w-0 flex-col gap-4 max-md:[&_[data-slot=suggestion]]:min-h-11 max-md:[&_[data-slot=tool]_button]:min-h-11">
        <h3 id="agent-title" class="text-foreground font-bold">Agent run</h3>
        <!-- A fixed floor, so the panel does not grow while the calls arrive. -->
        <div class="flex min-h-[17rem] flex-col gap-2 [&_.cn-tool]:rounded-lg">
          <iv-bubble align="end" variant="muted"><iv-bubble-content>{{ run().prompt }}</iv-bubble-content></iv-bubble>
          @for (call of shown(); track run().id + call.tool) {
            <iv-tool [name]="call.tool" [args]="call.args" [result]="call.result" [status]="status($index)" />
          }
          <p role="status" class="text-foreground text-sm text-pretty">{{ finished() ? run().done : '' }}</p>
        </div>
        <iv-suggestions label="Requests" (pick)="select($event)">
          @for (r of runs; track r.id) {
            <button ivSuggestion [value]="r.id" [variant]="r.id === run().id ? 'default' : 'outline'" [attr.aria-pressed]="r.id === run().id" [attr.data-testid]="'run-' + r.id">{{ r.label }}</button>
          }
        </iv-suggestions>
        <div class="flex items-center justify-between gap-2">
          <p class="text-muted-foreground text-sm text-pretty">A replay. The tools, commands and screen are real.</p>
          @if (!reduced()) {
            <button ivButton type="button" variant="ghost" size="sm" data-testid="replay" (click)="play()">Replay</button>
          }
        </div>
      </section>
  `,
})
export class HomeAgent {
  /** The run shown here; its screen shows in the hero. */
  readonly run = model<AgentRun>(AGENT_RUNS[0]);

  protected readonly runs = AGENT_RUNS;
  /** Calls shown so far. One past the last call: the run is finished. Every run has the same number of calls. */
  private readonly step = signal(AGENT_RUNS[0].calls.length + 1);
  protected readonly shown = computed(() => this.run().calls.slice(0, this.step()));
  protected readonly finished = computed(() => this.step() > this.run().calls.length);
  protected readonly reduced = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const doc = inject(DOCUMENT);
    const host: HTMLElement = inject(ElementRef).nativeElement;
    let observer: IntersectionObserver | undefined;
    afterNextRender(() => {
      const win = doc.defaultView!;
      this.reduced.set(win.matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (!win.IntersectionObserver) return;
      observer = new win.IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer!.disconnect();
        this.play();
      });
      observer.observe(host);
    });
    inject(DestroyRef).onDestroy(() => {
      observer?.disconnect();
      clearTimeout(this.timer);
    });
  }

  protected status(index: number): IvToolStatus {
    return !this.finished() && index === this.step() - 1 ? 'running' : 'done';
  }

  protected select(id: string): void {
    this.run.set(AGENT_RUNS.find((r) => r.id === id)!);
    this.play();
  }

  protected play(): void {
    clearTimeout(this.timer);
    const total = this.run().calls.length;
    if (this.reduced()) return this.step.set(total + 1);
    this.step.set(0);
    const next = () => {
      this.step.update((s) => s + 1);
      if (this.step() <= total) this.timer = setTimeout(next, STEP_MS);
    };
    this.timer = setTimeout(next, STEP_MS);
  }
}

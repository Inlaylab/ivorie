import { ChangeDetectionStrategy, Component, DOCUMENT, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal, viewChild } from '@angular/core';
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_SUGGESTIONS_IMPORTS } from '@inlaylab/ivorie/suggestions';
import { IV_TABS_IMPORTS } from '@inlaylab/ivorie/tabs';
import { IvTool, type IvToolStatus } from '@inlaylab/ivorie/tool';
import { BLOCKS } from '../../generated/blocks';
import type { PlaygroundLook } from '../playground/playground-look';
import { ThemePicker } from '../playground/theme-picker';
import { PreviewFrame } from '../preview/preview-frame';
import { BlockCode } from './block-code';
import { AGENT_RUNS } from './home-agent-runs';

/** Time between two calls of a run. */
const STEP_MS = 800;

/**
 * The home demo: a replay of an agent building a screen with the MCP server, next to the real block.
 * It renders finished, so it reads without scripts and with reduced motion; in view it plays once.
 */
@Component({
  selector: 'docs-home-agent',
  imports: [IV_BUBBLE_IMPORTS, IvButton, IV_SUGGESTIONS_IMPORTS, IV_TABS_IMPORTS, IvTool, ThemePicker, PreviewFrame, BlockCode],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Its two parts are cells of the hero's grid: the run under the intro, the screen beside both.
  host: { class: 'contents' },
  template: `
      <section aria-labelledby="agent-title" class="flex min-w-0 flex-col gap-4 pr-(--docs-gutter) lg:pr-0 lg:pb-12">
        <h2 id="agent-title" class="text-foreground font-bold">Agent run</h2>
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

        <!-- Phones get the run only: a whole screen has no room under 640px. -->
        <iv-tabs #screen defaultValue="preview" class="docs-hero-screen docs-ground min-w-0 gap-4 max-sm:hidden">
          <div class="mx-auto flex w-full max-w-(--docs-window) items-center justify-between gap-2">
            <docs-theme-picker [look]="look()" name="demo" dropdown class="w-full max-w-44" />
            <iv-tabs-list aria-label="Result">
              <iv-tabs-trigger value="preview">Preview</iv-tabs-trigger>
              <iv-tabs-trigger value="code">Code</iv-tabs-trigger>
            </iv-tabs-list>
          </div>
          <iv-tabs-content value="preview">
            <!-- The frame loads only in view; until then a block of the same height holds its place. -->
            <div class="docs-hero-frame docs-window transition-opacity duration-(--docs-dur) motion-reduce:transition-none" [class.opacity-40]="!finished()">
              @if (visible()) {
                <docs-preview-frame class="h-full" [path]="'preview/block/' + run().block" [code]="look().code()" [label]="title() + ' preview'" />
              } @else {
                <div data-testid="screen-placeholder" class="bg-muted h-full" aria-hidden="true"></div>
              }
            </div>
          </iv-tabs-content>
          <iv-tabs-content value="code">
            <docs-block-code [entry]="entry()" maxHeight="48rem" class="docs-hero-frame docs-window" />
          </iv-tabs-content>
        </iv-tabs>
  `,
})
export class HomeAgent {
  readonly look = input.required<PlaygroundLook>();

  protected readonly runs = AGENT_RUNS;
  protected readonly run = signal(AGENT_RUNS[0]);
  /** Calls shown so far. One past the last call: the run is finished. */
  private readonly step = signal(AGENT_RUNS[0].calls.length + 1);
  protected readonly shown = computed(() => this.run().calls.slice(0, this.step()));
  protected readonly finished = computed(() => this.step() > this.run().calls.length);
  protected readonly reduced = signal(false);
  protected readonly visible = signal(false);
  protected readonly entry = computed(() => BLOCKS.find((b) => b.name === this.run().block)!);
  protected readonly title = computed(() => this.entry().title);
  private readonly screen = viewChild.required('screen', { read: ElementRef });
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const doc = inject(DOCUMENT);
    let observer: IntersectionObserver | undefined;
    afterNextRender(() => {
      const win = doc.defaultView!;
      this.reduced.set(win.matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (!win.IntersectionObserver) return this.visible.set(true);
      observer = new win.IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer!.disconnect();
        this.visible.set(true);
        this.play();
      });
      // Not the host: it has no box of its own.
      observer.observe(this.screen().nativeElement);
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

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  LOCALE_ID,
  computed,
  inject,
  input,
  model,
  signal,
  viewChildren,
} from '@angular/core';
import { cn } from '@inlaylab/ivorie/core';
import { IvIcon } from '@inlaylab/ivorie/icon';

/** One timed step of an agent run. Spans nest by `parentId`. */
export interface IvSpan {
  id: string;
  name: string;
  /** In ms, on any clock that all spans share. */
  start: number;
  /** In ms. For a running span, the time so far. */
  duration: number;
  parentId?: string;
  status?: 'running' | 'error' | 'ok';
  /** A short word such as `agent`, `llm` or `tool`. */
  kind?: string;
  /** This span's own tokens, without its children: the total adds all spans. */
  tokens?: number;
  /** This span's own cost, without its children. */
  cost?: number;
}

interface Row {
  span: IvSpan;
  depth: number;
  /** Index of the parent row, -1 for a root. */
  up: number;
  pos: number;
  size: number;
  parent: boolean;
  open: boolean;
}

const GRID =
  'grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_4.5rem] items-center gap-x-2 @xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_4.5rem_4.5rem_4.5rem]';

function time(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  if (ms < 60_000) return `${+(ms / 1000).toFixed(1)} s`;
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)} m ${seconds % 60} s`;
}

/** The spans of an agent run on one time axis, as a tree grid. Narrow containers hide kind, tokens and cost. */
@Component({
  selector: 'iv-trace-waterfall',
  imports: [IvIcon],
  host: { 'data-slot': 'trace-waterfall', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="treegrid" [attr.aria-label]="label()">
      <div role="row" data-slot="trace-waterfall-header" class="cn-trace-waterfall-header ${GRID}">
        <span role="columnheader" class="truncate">Span</span>
        <span role="columnheader" class="flex min-w-0 justify-between tabular-nums">
          <span class="sr-only">Timeline</span>
          <span aria-hidden="true">0</span>
          <span aria-hidden="true" class="hidden @xl:inline">{{ time(axis().length / 2) }}</span>
          <span aria-hidden="true">{{ time(axis().length) }}</span>
        </span>
        <span role="columnheader" class="text-end">Time</span>
        <span role="columnheader" class="hidden text-end @xl:block">Tokens</span>
        <span role="columnheader" class="hidden text-end @xl:block">Cost</span>
      </div>
      @for (row of rows(); track row.span.id; let i = $index) {
        <div
          #item
          role="row"
          data-slot="trace-waterfall-row"
          class="cn-trace-waterfall-row ${GRID} cursor-pointer outline-none"
          [attr.data-id]="row.span.id"
          [attr.data-status]="row.span.status ?? null"
          [attr.data-kind]="row.span.kind ?? null"
          [attr.aria-level]="row.depth + 1"
          [attr.aria-posinset]="row.pos"
          [attr.aria-setsize]="row.size"
          [attr.aria-expanded]="row.parent ? row.open : null"
          [attr.aria-selected]="selected() === row.span.id"
          [tabIndex]="tabStop() === row.span.id ? 0 : -1"
          (focus)="focused.set(row.span.id)"
          (click)="selected.set(row.span.id)"
          (keydown)="onKey($event, i)"
        >
          <span role="rowheader" class="flex min-w-0 items-center gap-1" [style.padding-inline-start.rem]="row.depth * 0.75">
            @if (row.parent) {
              <!-- Pointer only: the arrow keys do this from the keyboard. -->
              <span
                aria-hidden="true"
                data-slot="trace-waterfall-toggle"
                class="cn-trace-waterfall-toggle grid size-5 shrink-0 place-items-center pointer-coarse:size-8"
                (click)="$event.stopPropagation(); toggle(row.span.id)"
              >
                <svg ivIcon="chevron-right" class="size-3.5 motion-safe:transition-transform" [class]="row.open ? 'rotate-90' : 'rtl:rotate-180'"></svg>
              </span>
            } @else {
              <span aria-hidden="true" class="size-5 shrink-0 pointer-coarse:size-8"></span>
            }
            @if (row.span.status === 'error') {
              <svg ivIcon="circle-alert" class="text-destructive size-3.5 shrink-0"></svg><span class="sr-only">Failed</span>
            } @else if (row.span.status === 'running') {
              <svg ivIcon="loader-circle" class="size-3.5 shrink-0 motion-safe:animate-spin"></svg><span class="sr-only">Running</span>
            }
            <span class="truncate" [title]="row.span.name">{{ row.span.name }}</span>
            @if (row.span.kind) {
              <span class="cn-trace-waterfall-kind hidden shrink-0 @xl:inline">{{ row.span.kind }}</span>
            }
          </span>
          <span role="gridcell" class="cn-trace-waterfall-track block min-w-0 overflow-hidden">
            <span class="sr-only">Starts at {{ time(row.span.start - axis().start) }}</span>
            <span
              aria-hidden="true"
              data-slot="trace-waterfall-bar"
              class="cn-trace-waterfall-bar block min-w-0.5"
              [style.margin-inline-start.%]="((row.span.start - axis().start) / (axis().length || 1)) * 100"
              [style.width.%]="(row.span.duration / (axis().length || 1)) * 100"
            ></span>
          </span>
          <span role="gridcell" class="text-end tabular-nums">{{ time(row.span.duration) }}</span>
          <span role="gridcell" class="hidden text-end tabular-nums @xl:block">{{ count(row.span.tokens) }}</span>
          <span role="gridcell" class="hidden text-end tabular-nums @xl:block">{{ money(row.span.cost) }}</span>
        </div>
      }
      <div role="row" data-slot="trace-waterfall-total" class="cn-trace-waterfall-total ${GRID}">
        <span role="rowheader">Total</span>
        <span role="gridcell"></span>
        <span role="gridcell" class="text-end tabular-nums">{{ time(axis().length) }}</span>
        <span role="gridcell" class="hidden text-end tabular-nums @xl:block">{{ count(totals().tokens) }}</span>
        <span role="gridcell" class="hidden text-end tabular-nums @xl:block">{{ money(totals().cost) }}</span>
      </div>
    </div>
  `,
})
export class IvTraceWaterfall {
  readonly spans = input.required<readonly IvSpan[]>();
  /** The id of the selected span. */
  readonly selected = model<string | null>(null);
  /** The ids of the closed parents. All are open at first. */
  readonly collapsed = model<readonly string[]>([]);
  /** Currency code of `cost`. */
  readonly currency = input('USD');
  /** Accessible name of the grid. */
  readonly label = input('Trace');
  readonly class = input('');

  private readonly locale = inject(LOCALE_ID);
  private readonly items = viewChildren<ElementRef<HTMLElement>>('item');
  protected readonly focused = signal<string | null>(null);
  protected readonly time = time;
  protected readonly classes = computed(() => cn('cn-trace-waterfall @container block w-full min-w-0', this.class()));

  protected readonly axis = computed(() => {
    const spans = this.spans();
    const start = spans.reduce((min, s) => Math.min(min, s.start), spans[0]?.start ?? 0);
    const end = spans.reduce((max, s) => Math.max(max, s.start + s.duration), start);
    return { start, length: end - start };
  });
  protected readonly totals = computed(() => {
    let tokens: number | undefined;
    let cost: number | undefined;
    for (const span of this.spans()) {
      if (span.tokens !== undefined) tokens = (tokens ?? 0) + span.tokens;
      if (span.cost !== undefined) cost = (cost ?? 0) + span.cost;
    }
    return { tokens, cost };
  });

  protected readonly rows = computed(() => {
    const sorted = [...this.spans()].sort((a, b) => a.start - b.start);
    const ids = new Set(sorted.map((s) => s.id));
    const children = new Map<string | undefined, IvSpan[]>();
    for (const span of sorted) {
      const parent = span.parentId !== undefined && ids.has(span.parentId) ? span.parentId : undefined;
      const list = children.get(parent);
      if (list) list.push(span);
      else children.set(parent, [span]);
    }
    const closed = new Set(this.collapsed());
    const seen = new Set<string>();
    const out: Row[] = [];
    const visit = (list: IvSpan[], depth: number, up: number, shown: boolean) =>
      list.forEach((span, n) => {
        if (seen.has(span.id)) return;
        seen.add(span.id);
        const kids = children.get(span.id) ?? [];
        const open = !closed.has(span.id);
        const at = out.length;
        if (shown) out.push({ span, depth, up, pos: n + 1, size: list.length, parent: kids.length > 0, open });
        visit(kids, depth + 1, at, shown && open);
      });
    visit(children.get(undefined) ?? [], 0, -1, true);
    // Spans in a parent loop have no root. Show them, so nothing is lost.
    for (const span of sorted) visit([span], 0, -1, true);
    return out;
  });

  protected readonly tabStop = computed(() => {
    const shown = this.rows().map((r) => r.span.id);
    return [this.focused(), this.selected()].find((id) => id !== null && shown.includes(id)) ?? shown[0];
  });

  private readonly numbers = computed(() => ({
    count: new Intl.NumberFormat(this.locale),
    money: new Intl.NumberFormat(this.locale, { style: 'currency', currency: this.currency(), maximumFractionDigits: 4 }),
  }));

  protected count(value: number | undefined): string {
    return value === undefined ? '' : this.numbers().count.format(value);
  }

  protected money(value: number | undefined): string {
    return value === undefined ? '' : this.numbers().money.format(value);
  }

  protected toggle(id: string): void {
    this.collapsed.update((all) => (all.includes(id) ? all.filter((v) => v !== id) : [...all, id]));
  }

  protected onKey(event: KeyboardEvent, i: number): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const row = this.rows()[i];
    const rtl = (event.target as Element).closest('[dir]')?.getAttribute('dir') === 'rtl';
    let to: number | undefined;
    switch (event.key) {
      case 'ArrowDown':
        to = i + 1;
        break;
      case 'ArrowUp':
        to = i - 1;
        break;
      case 'Home':
        to = 0;
        break;
      case 'End':
        to = this.rows().length - 1;
        break;
      case rtl ? 'ArrowLeft' : 'ArrowRight':
        if (row.parent && !row.open) this.toggle(row.span.id);
        else if (row.parent) to = i + 1;
        break;
      case rtl ? 'ArrowRight' : 'ArrowLeft':
        if (row.parent && row.open) this.toggle(row.span.id);
        else to = row.up;
        break;
      case 'Enter':
      case ' ':
        this.selected.set(row.span.id);
        break;
      default:
        return;
    }
    event.preventDefault();
    if (to !== undefined) this.items()[to]?.nativeElement.focus();
  }
}

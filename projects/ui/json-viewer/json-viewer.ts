import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  computed,
  inject,
  input,
  numberAttribute,
  signal,
  viewChildren,
} from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvIdGenerator, cn, ivCopy } from '@inlaylab/ivorie/core';
import { IvIcon } from '@inlaylab/ivorie/icon';

interface Row {
  path: string;
  key: string | null;
  value: unknown;
  type: string;
  text: string;
  level: number;
  /** Index of the parent row, -1 for the root. */
  up: number;
  pos: number;
  size: number;
  branch: boolean;
  open: boolean;
  long: boolean;
  full: boolean;
}

/** `JSON.stringify` that writes `[Circular]` for a loop and a string for a bigint, instead of throwing. */
function toJson(value: unknown): string | undefined {
  const stack: unknown[] = [];
  return JSON.stringify(
    value,
    function (this: unknown, _key, v: unknown) {
      if (typeof v === 'bigint') return v.toString();
      if (typeof v !== 'object' || v === null) return v;
      // `this` holds `v`: drop what is not on the way down to it.
      while (stack.length && stack[stack.length - 1] !== this) stack.pop();
      if (stack.includes(v)) return '[Circular]';
      stack.push(v);
      return v;
    },
    2,
  );
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * A JSON value as a tree: open and close branches, copy the whole value or one node, read long strings in full.
 * Everything renders as text.
 */
@Component({
  selector: 'iv-json-viewer',
  imports: [IvButton, IvIcon],
  host: { 'data-slot': 'json-viewer', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      ivButton
      type="button"
      variant="ghost"
      size="icon-sm"
      data-slot="json-viewer-copy-all"
      class="absolute end-1.5 top-1.5 z-10 pointer-coarse:size-11"
      [attr.aria-label]="copyLabel()"
      (click)="copy('', value())"
    >
      <svg [ivIcon]="copied() && copiedPath() === '' ? 'check' : 'copy'"></svg>
    </button>
    <span [id]="hintId" class="sr-only">Press Control or Command and C to copy the focused value.</span>
    <div role="tree" class="min-w-0 pe-10" [attr.aria-label]="label()" [attr.aria-describedby]="hintId">
      @for (row of rows(); track row.path; let i = $index) {
        <div
          #item
          role="treeitem"
          data-slot="json-viewer-row"
          class="cn-json-viewer-row group/json-row flex min-w-0 items-start gap-1 outline-none pointer-coarse:min-h-11 pointer-coarse:items-center"
          [style.padding-inline-start.rem]="row.level - 1"
          [attr.aria-level]="row.level"
          [attr.aria-posinset]="row.pos"
          [attr.aria-setsize]="row.size"
          [attr.aria-expanded]="row.branch ? row.open : null"
          [tabIndex]="tabStop() === row.path ? 0 : -1"
          (focus)="focused.set(row.path)"
          (click)="row.branch && toggle(row)"
          (keydown)="onKey($event, i)"
        >
          @if (row.branch) {
            <svg ivIcon="chevron-right" class="mt-0.5 size-3.5 shrink-0 motion-safe:transition-transform" [class]="row.open ? 'rotate-90' : 'rtl:rotate-180'"></svg>
          } @else {
            <span aria-hidden="true" class="size-3.5 shrink-0"></span>
          }
          <span class="min-w-0 wrap-anywhere">
            @if (row.key !== null) {
              <span class="cn-json-viewer-key">{{ row.key }}: </span>
            }
            <span class="cn-json-viewer-value" [attr.data-type]="row.type">{{ row.text }}</span>
            @if (row.long) {
              &ngsp;<span data-slot="json-viewer-more" class="cn-json-viewer-more cursor-pointer" (click)="showAll(row)">{{
                row.full ? 'Show less' : 'Show all'
              }}</span>
            }
          </span>
          <!-- Pointer only: Control or Command and C does this from the keyboard. -->
          <span
            aria-hidden="true"
            data-slot="json-viewer-copy"
            title="Copy"
            class="cn-json-viewer-copy ms-auto grid size-5 shrink-0 cursor-pointer place-items-center opacity-0 group-hover/json-row:opacity-100 group-focus/json-row:opacity-100 pointer-coarse:size-11 pointer-coarse:opacity-100"
            (click)="$event.stopPropagation(); copy(row.path, row.value)"
          >
            <svg [ivIcon]="copied() && copiedPath() === row.path ? 'check' : 'copy'" class="size-3.5"></svg>
          </span>
        </div>
      }
    </div>
    <span role="status" class="sr-only">{{ copied() ? 'Copied' : said() }}</span>
  `,
})
export class IvJsonViewer {
  readonly value = input.required<unknown>();
  /** How many levels are open at first. */
  readonly expandDepth = input(1, { transform: numberAttribute });
  /** Longer strings are cut until the person asks for all. */
  readonly maxLength = input(80, { transform: numberAttribute });
  /** Accessible name of the tree. */
  readonly label = input('JSON');
  /** Name of the button that copies the whole value. */
  readonly copyLabel = input('Copy JSON');
  readonly class = input('');

  protected readonly hintId = inject(IvIdGenerator).next('iv-json-viewer-hint');
  private readonly doc = inject(DOCUMENT);
  private readonly items = viewChildren<ElementRef<HTMLElement>>('item');
  private readonly clipboard = ivCopy();
  protected readonly copied = this.clipboard.copied;
  protected readonly copiedPath = signal('');
  protected readonly said = signal('');
  protected readonly focused = signal('');
  /** Branches the person opened or closed, by path. They stay that way when `value` changes. */
  private readonly toggled = signal<ReadonlyMap<string, boolean>>(new Map());
  private readonly full = signal<ReadonlySet<string>>(new Set());
  protected readonly classes = computed(() => cn('cn-json-viewer relative block min-w-0', this.class()));

  // shortcut: every open node is in the DOM, add virtual scrolling when open arrays reach thousands of items.
  protected readonly rows = computed(() => {
    const [depth, max, toggled, full] = [this.expandDepth(), this.maxLength(), this.toggled(), this.full()];
    const out: Row[] = [];
    const above = new Set<unknown>();
    const visit = (value: unknown, key: string | null, path: string, level: number, up: number, pos: number, size: number) => {
      const json = (value as { toJSON?: unknown } | null | undefined)?.toJSON;
      const v: unknown = typeof json === 'function' ? json.call(value) : value;
      const object = typeof v === 'object' && v !== null;
      const circular = object && above.has(v);
      const keys = object && !circular ? Object.keys(v as object) : [];
      const type = v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;
      const long = typeof v === 'string' && v.length > max;
      const row: Row = {
        path,
        key,
        value: v,
        type,
        level,
        up,
        pos,
        size,
        long,
        full: long && full.has(path),
        branch: keys.length > 0,
        open: keys.length > 0 && (toggled.get(path) ?? level <= depth),
        text: '',
      };
      if (circular) row.text = '[Circular]';
      else if (type === 'array') row.text = keys.length ? `[ ${plural(keys.length, 'item')} ]` : '[]';
      else if (type === 'object') row.text = keys.length ? `{ ${plural(keys.length, 'key')} }` : '{}';
      else if (typeof v === 'string') row.text = JSON.stringify(long && !row.full ? `${v.slice(0, max)}…` : v);
      else row.text = type === 'function' ? '[Function]' : String(v);
      const at = out.push(row) - 1;
      if (!row.open) return;
      above.add(v);
      keys.forEach((k, n) => {
        const step = type === 'array' ? k : JSON.stringify(k);
        visit((v as Record<string, unknown>)[k], k, `${path}[${step}]`, level + 1, at, n + 1, keys.length);
      });
      above.delete(v);
    };
    visit(this.value(), null, '$', 1, -1, 1, 1);
    return out;
  });

  protected readonly tabStop = computed(() => {
    const focused = this.focused();
    return this.rows().some((r) => r.path === focused) ? focused : '$';
  });

  protected copy(path: string, value: unknown): void {
    this.copiedPath.set(path);
    this.clipboard.copy(typeof value === 'string' ? value : (toJson(value) ?? String(value)));
  }

  protected toggle(row: Row): void {
    this.toggled.update((all) => new Map(all).set(row.path, !row.open));
  }

  protected showAll(row: Row): void {
    this.full.update((all) => {
      const next = new Set(all);
      if (!next.delete(row.path)) next.add(row.path);
      return next;
    });
    this.said.set(row.full ? 'Text shortened' : 'Showing all text');
  }

  protected onKey(event: KeyboardEvent, i: number): void {
    const row = this.rows()[i];
    if (event.ctrlKey || event.metaKey) {
      // Selected text copies as usual.
      if (event.key.toLowerCase() !== 'c' || this.doc.getSelection()?.toString()) return;
      event.preventDefault();
      this.copy(row.path, row.value);
      return;
    }
    if (event.altKey) return;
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
        if (row.branch && !row.open) this.toggle(row);
        else if (row.branch) to = i + 1;
        break;
      case rtl ? 'ArrowRight' : 'ArrowLeft':
        if (row.open) this.toggle(row);
        else to = row.up;
        break;
      case 'Enter':
      case ' ':
        if (row.branch) this.toggle(row);
        else if (row.long) this.showAll(row);
        break;
      default:
        return;
    }
    event.preventDefault();
    if (to !== undefined) this.items()[to]?.nativeElement.focus();
  }
}

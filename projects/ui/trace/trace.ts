import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core'
import { IvIdGenerator, cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'

/** Running shimmers the title, error turns it red, pending dims it. */
export type TraceStatus = 'running' | 'error' | 'pending'

/** What an agent did, one line per step: tool calls, searches, thinking. */
@Component({
  selector: 'iv-trace',
  host: { 'data-slot': 'trace', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvTrace {
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn(
      'cn-trace flex w-full min-w-0 flex-col *:has-[>[data-slot=trace-line]]:flex *:has-[>[data-slot=trace-line]]:w-fit *:has-[>[data-slot=trace-line]]:max-w-full *:has-[>[data-slot=trace-line]]:min-w-0 *:has-[>[data-slot=trace-line]]:text-left *:has-[>[data-slot=trace-line]]:outline-none',
      this.class(),
    ),
  )
}

/** One step. Put it in a link or button to make it clickable. */
@Component({
  selector: 'iv-trace-line',
  host: { 'data-slot': 'trace-line', '[attr.data-status]': 'status() ?? null', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvTraceLine {
  readonly status = input<TraceStatus>()
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn(
      'cn-trace-line flex w-fit max-w-full min-w-0 items-center text-muted-foreground transition-colors in-[a,button]:cursor-pointer in-[a:hover,button:hover]:text-foreground data-[status=error]:text-destructive data-[status=error]:in-[a:hover,button:hover]:text-destructive data-[status=pending]:opacity-60 data-[status=running]:*:data-[slot=trace-title]:shimmer',
      this.class(),
    ),
  )
}

@Component({
  selector: 'iv-trace-icon',
  host: { 'data-slot': 'trace-icon', 'aria-hidden': 'true', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvTraceIcon {
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn('cn-trace-icon flex shrink-0 items-center justify-center [&_svg]:pointer-events-none', this.class()),
  )
}

@Component({
  selector: 'iv-trace-title',
  host: { 'data-slot': 'trace-title', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvTraceTitle {
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-trace-title min-w-0 truncate motion-reduce:shimmer-none', this.class()))
}

/** A short detail after the title: a duration, a count. */
@Component({
  selector: 'iv-trace-description',
  host: { 'data-slot': 'trace-description', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvTraceDescription {
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn('cn-trace-description shrink-0 text-muted-foreground/70 tabular-nums', this.class()),
  )
}

/** A step with details that open below it, such as the reasoning behind it. */
@Component({
  selector: 'iv-trace-collapsible',
  host: {
    'data-slot': 'trace-collapsible',
    '[attr.data-state]': 'open() ? "open" : "closed"',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvTraceCollapsible {
  readonly open = model(false)
  readonly class = input('')

  /** @internal Shared by the trigger (`aria-controls`) and the content (`id`). */
  readonly contentId = inject(IvIdGenerator).next('iv-trace-content')
  protected readonly classes = computed(() => cn('cn-trace-collapsible flex w-full min-w-0 flex-col', this.class()))
}

/** Opens the details. Put a trace line in it; a chevron follows. */
@Component({
  selector: 'button[ivTraceCollapsibleTrigger]',
  imports: [IvTraceIcon, IvIcon],
  host: {
    type: 'button',
    'data-slot': 'trace-collapsible-trigger',
    '[attr.aria-expanded]': 'parent.open()',
    '[attr.aria-controls]': 'parent.contentId',
    '[attr.data-state]': 'parent.open() ? "open" : "closed"',
    '[class]': 'classes()',
    '(click)': 'parent.open.set(!parent.open())',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content /><iv-trace-icon
      class="transition-transform group-aria-expanded/trace-collapsible-trigger:rotate-90"
      ><svg ivIcon="chevron-right"></svg
    ></iv-trace-icon>`,
})
export class IvTraceCollapsibleTrigger {
  readonly class = input('')

  protected readonly parent = inject(IvTraceCollapsible)
  protected readonly classes = computed(() =>
    cn(
      'cn-trace-collapsible-trigger group/trace-collapsible-trigger flex w-fit max-w-full min-w-0 cursor-pointer items-center text-left text-muted-foreground transition-colors outline-none hover:text-foreground has-[[data-status=error]]:text-destructive',
      this.class(),
    ),
  )
}

/** The details. Closed, it stays in the DOM for the height animation; inert keeps it out of focus. */
@Component({
  selector: 'iv-trace-collapsible-content',
  host: {
    'data-slot': 'trace-collapsible-content',
    '[id]': 'parent.contentId',
    '[attr.data-state]': 'parent.open() ? "open" : "closed"',
    '[attr.inert]': 'parent.open() ? null : ""',
    class: 'cn-trace-collapsible-content grid min-w-0 transition-[grid-template-rows] duration-200 ease-in-out',
    '[style.grid-template-rows]': 'parent.open() ? "1fr" : "0fr"',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="overflow-hidden">
    <div data-slot="trace-collapsible-content-inner" [class]="classes()"><ng-content /></div>
  </div>`,
})
export class IvTraceCollapsibleContent {
  /** Class for the inner box that holds the content. */
  readonly class = input('')

  protected readonly parent = inject(IvTraceCollapsible)
  protected readonly classes = computed(() =>
    cn('cn-trace-collapsible-content-inner min-w-0 wrap-break-word text-muted-foreground', this.class()),
  )
}

export const IV_TRACE_IMPORTS = [
  IvTrace,
  IvTraceLine,
  IvTraceIcon,
  IvTraceTitle,
  IvTraceDescription,
  IvTraceCollapsible,
  IvTraceCollapsibleTrigger,
  IvTraceCollapsibleContent,
] as const

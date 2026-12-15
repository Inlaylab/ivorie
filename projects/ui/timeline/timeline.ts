import { Directive, computed, input } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'

/** Events in order, down the page or across it: `<ol ivTimeline>` with `<li ivTimelineItem>`. */
@Directive({
  selector: '[ivTimeline]',
  host: { 'data-slot': 'timeline', '[attr.data-orientation]': 'orientation()', '[class]': 'classes()' },
})
export class IvTimeline {
  readonly orientation = input<'vertical' | 'horizontal'>('vertical')
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn('cn-timeline group/timeline flex data-[orientation=vertical]:flex-col', this.class()),
  )
}

// A dot (the item's own marker replaces it) and a line to the next item.
const ITEM = [
  'cn-timeline-item relative min-w-0 before:absolute after:absolute last:after:hidden has-data-[slot=timeline-marker]:before:hidden',
  'group-data-[orientation=vertical]/timeline:pb-6 group-data-[orientation=vertical]/timeline:pl-8 group-data-[orientation=vertical]/timeline:last:pb-0',
  'group-data-[orientation=vertical]/timeline:before:top-1 group-data-[orientation=vertical]/timeline:before:left-[0.3125rem]',
  'group-data-[orientation=vertical]/timeline:after:top-6 group-data-[orientation=vertical]/timeline:after:bottom-1 group-data-[orientation=vertical]/timeline:after:left-2.5 group-data-[orientation=vertical]/timeline:after:w-px',
  'group-data-[orientation=horizontal]/timeline:flex-1 group-data-[orientation=horizontal]/timeline:pt-8 group-data-[orientation=horizontal]/timeline:pr-4',
  'group-data-[orientation=horizontal]/timeline:before:top-[0.3125rem] group-data-[orientation=horizontal]/timeline:before:left-0',
  'group-data-[orientation=horizontal]/timeline:after:top-2.5 group-data-[orientation=horizontal]/timeline:after:right-1 group-data-[orientation=horizontal]/timeline:after:left-6 group-data-[orientation=horizontal]/timeline:after:h-px',
].join(' ')

@Directive({
  selector: '[ivTimelineItem]',
  host: { 'data-slot': 'timeline-item', '[class]': 'classes()' },
})
export class IvTimelineItem {
  readonly class = input('')
  protected readonly classes = computed(() => cn(ITEM, this.class()))
}

/** An icon or number in place of the dot. Decoration: the title says what happened. */
@Directive({
  selector: '[ivTimelineMarker]',
  host: { 'data-slot': 'timeline-marker', 'aria-hidden': 'true', '[class]': 'classes()' },
})
export class IvTimelineMarker {
  readonly class = input('')
  protected readonly classes = computed(() =>
    cn('cn-timeline-marker absolute top-0 left-0 grid size-5 place-items-center [&_svg]:size-3', this.class()),
  )
}

@Directive({
  selector: '[ivTimelineTime]',
  host: { 'data-slot': 'timeline-time', '[class]': 'classes()' },
})
export class IvTimelineTime {
  readonly class = input('')
  protected readonly classes = computed(() => cn('cn-timeline-time block', this.class()))
}

@Directive({
  selector: '[ivTimelineTitle]',
  host: { 'data-slot': 'timeline-title', '[class]': 'classes()' },
})
export class IvTimelineTitle {
  readonly class = input('')
  protected readonly classes = computed(() => cn('cn-timeline-title', this.class()))
}

@Directive({
  selector: '[ivTimelineDescription]',
  host: { 'data-slot': 'timeline-description', '[class]': 'classes()' },
})
export class IvTimelineDescription {
  readonly class = input('')
  protected readonly classes = computed(() => cn('cn-timeline-description', this.class()))
}

export const IV_TIMELINE_IMPORTS = [IvTimeline, IvTimelineItem, IvTimelineMarker, IvTimelineTime, IvTimelineTitle, IvTimelineDescription] as const

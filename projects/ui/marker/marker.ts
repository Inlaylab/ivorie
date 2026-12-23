import { Component, ChangeDetectionStrategy, computed, input } from '@angular/core'
import { cva, VariantProps } from 'class-variance-authority'
import { cn } from '@inlaylab/ivorie/core'

export const markerVariants = cva('cn-marker group/marker relative flex w-full items-center', {
  variants: {
    variant: {
      default: 'cn-marker-variant-default',
      separator: 'cn-marker-variant-separator',
      border: 'cn-marker-variant-border',
    },
  },
})

export type MarkerVariants = VariantProps<typeof markerVariants>

/** A line of context in a thread: a date, "New messages", a status. `[ivMarker]` puts it on any element. */
@Component({
  selector: 'iv-marker, [ivMarker]',
  host: {
    'data-slot': 'marker',
    '[attr.data-variant]': 'variant()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvMarker {
  readonly variant = input<NonNullable<MarkerVariants['variant']>>('default')
  readonly class = input('')

  protected readonly classes = computed(() => cn(markerVariants({ variant: this.variant() }), this.class()))
}

@Component({
  selector: 'iv-marker-icon',
  host: {
    'data-slot': 'marker-icon',
    'aria-hidden': 'true',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvMarkerIcon {
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-marker-icon shrink-0', this.class()))
}

@Component({
  selector: 'iv-marker-content',
  host: {
    'data-slot': 'marker-content',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvMarkerContent {
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-marker-content min-w-0 wrap-break-word', this.class()))
}

export const IV_MARKER_IMPORTS = [IvMarker, IvMarkerIcon, IvMarkerContent] as const

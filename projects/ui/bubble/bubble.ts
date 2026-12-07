import { Component, ChangeDetectionStrategy, computed, input } from '@angular/core'
import { cva, VariantProps } from 'class-variance-authority'
import { cn } from '@inlaylab/ivorie/core'

export const bubbleVariants = cva('cn-bubble group/bubble relative flex w-fit min-w-0 flex-col', {
  variants: {
    variant: {
      default: 'cn-bubble-variant-default',
      secondary: 'cn-bubble-variant-secondary',
      muted: 'cn-bubble-variant-muted',
      tinted: 'cn-bubble-variant-tinted',
      outline: 'cn-bubble-variant-outline',
      ghost: 'cn-bubble-variant-ghost',
      destructive: 'cn-bubble-variant-destructive',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

export type BubbleVariants = VariantProps<typeof bubbleVariants>

export const bubbleReactionsVariants = cva('cn-bubble-reactions absolute z-10 flex w-fit items-center justify-center', {
  variants: {
    side: {
      top: 'cn-bubble-reactions-side-top',
      bottom: 'cn-bubble-reactions-side-bottom',
    },
    align: {
      start: 'cn-bubble-reactions-align-start',
      end: 'cn-bubble-reactions-align-end',
    },
  },
  defaultVariants: {
    side: 'bottom',
    align: 'end',
  },
})

@Component({
  selector: 'iv-bubble-group',
  host: {
    'data-slot': 'bubble-group',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvBubbleGroup {
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-bubble-group flex min-w-0 flex-col', this.class()))
}

@Component({
  selector: 'iv-bubble',
  host: {
    'data-slot': 'bubble',
    '[attr.data-variant]': 'variant()',
    '[attr.data-align]': 'align()',
    // A static align="end" attribute would also right-align the text inside.
    '[attr.align]': 'null',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvBubble {
  readonly variant = input<NonNullable<BubbleVariants['variant']>>('default')
  readonly align = input<'start' | 'end'>('start')
  readonly class = input('')

  protected readonly classes = computed(() => cn(bubbleVariants({ variant: this.variant() }), this.class()))
}

/** The bubble's body. `[ivBubbleContent]` makes a button or link the body. */
@Component({
  selector: 'iv-bubble-content, [ivBubbleContent]',
  host: {
    'data-slot': 'bubble-content',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvBubbleContent {
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn(
      'cn-bubble-content w-fit max-w-full min-w-0 overflow-hidden wrap-break-word [button]:text-left [button,a]:transition-colors',
      this.class(),
    ),
  )
}

@Component({
  selector: 'iv-bubble-reactions',
  host: {
    'data-slot': 'bubble-reactions',
    '[attr.data-side]': 'side()',
    '[attr.data-align]': 'align()',
    // A static align="end" attribute would also right-align the text inside.
    '[attr.align]': 'null',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvBubbleReactions {
  readonly side = input<'top' | 'bottom'>('bottom')
  readonly align = input<'start' | 'end'>('end')
  readonly class = input('')

  protected readonly classes = computed(() => cn(bubbleReactionsVariants({ side: this.side(), align: this.align() }), this.class()))
}

export const IV_BUBBLE_IMPORTS = [IvBubbleGroup, IvBubble, IvBubbleContent, IvBubbleReactions] as const

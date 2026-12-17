import { Component, ChangeDetectionStrategy, Directive, ElementRef, computed, inject, input } from '@angular/core'
import { cva, VariantProps } from 'class-variance-authority'
import { ButtonVariants, buttonVariants } from '@inlaylab/ivorie/button'
import { cn } from '@inlaylab/ivorie/core'

/** Where a file is: picked but not sent, on its way, being read, failed, or ready. */
export type AttachmentState = 'idle' | 'uploading' | 'processing' | 'error' | 'done'

export const attachmentVariants = cva(
  // min-w-0 sits on vertical only: every theme gives horizontal min-w-40, and a base utility would win over it.
  'cn-attachment group/attachment relative flex max-w-full shrink-0 flex-wrap border bg-card text-card-foreground transition-colors has-[>a,>button]:hover:bg-muted/50 data-[state=error]:border-destructive/30 data-[state=idle]:border-dashed',
  {
    variants: {
      size: {
        default: 'cn-attachment-size-default',
        sm: 'cn-attachment-size-sm',
        xs: 'cn-attachment-size-xs',
      },
      orientation: {
        horizontal: 'cn-attachment-orientation-horizontal items-center',
        vertical: 'cn-attachment-orientation-vertical min-w-0 flex-col',
      },
    },
  },
)

export type AttachmentVariants = VariantProps<typeof attachmentVariants>

export const attachmentMediaVariants = cva(
  'cn-attachment-media relative flex aspect-square shrink-0 items-center justify-center overflow-hidden group-data-[state=error]/attachment:bg-destructive/10 group-data-[state=error]/attachment:text-destructive [&_svg]:pointer-events-none',
  {
    variants: {
      variant: {
        icon: 'cn-attachment-media-variant-icon',
        image: 'cn-attachment-media-variant-image *:[img]:aspect-square *:[img]:w-full *:[img]:object-cover',
      },
    },
    defaultVariants: {
      variant: 'icon',
    },
  },
)

/** A file in a composer or a message: its media, name, details and actions. */
@Component({
  selector: 'iv-attachment',
  host: {
    'data-slot': 'attachment',
    '[attr.data-state]': 'state()',
    '[attr.data-size]': 'size()',
    '[attr.data-orientation]': 'orientation()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvAttachment {
  readonly state = input<AttachmentState>('done')
  readonly size = input<NonNullable<AttachmentVariants['size']>>('default')
  readonly orientation = input<NonNullable<AttachmentVariants['orientation']>>('horizontal')
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn(attachmentVariants({ size: this.size(), orientation: this.orientation() }), this.class()),
  )
}

@Component({
  selector: 'iv-attachment-media',
  host: {
    'data-slot': 'attachment-media',
    '[attr.data-variant]': 'variant()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvAttachmentMedia {
  readonly variant = input<'icon' | 'image'>('icon')
  readonly class = input('')

  protected readonly classes = computed(() => cn(attachmentMediaVariants({ variant: this.variant() }), this.class()))
}

@Component({
  selector: 'iv-attachment-content',
  host: {
    'data-slot': 'attachment-content',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvAttachmentContent {
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-attachment-content max-w-full min-w-0 flex-1', this.class()))
}

@Component({
  selector: 'iv-attachment-title',
  host: {
    'data-slot': 'attachment-title',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvAttachmentTitle {
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn(
      'cn-attachment-title block max-w-full min-w-0 truncate group-data-[state=processing]/attachment:shimmer group-data-[state=uploading]/attachment:shimmer',
      this.class(),
    ),
  )
}

@Component({
  selector: 'iv-attachment-description',
  host: {
    'data-slot': 'attachment-description',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvAttachmentDescription {
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn(
      'cn-attachment-description block max-w-full min-w-0 truncate text-muted-foreground group-data-[state=error]/attachment:text-destructive/80',
      this.class(),
    ),
  )
}

@Component({
  selector: 'iv-attachment-actions',
  host: {
    'data-slot': 'attachment-actions',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvAttachmentActions {
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-attachment-actions flex shrink-0 items-center', this.class()))
}

/** A small button on the attachment (remove, retry). Ghost and icon-xs unless set. */
@Directive({
  selector: 'button[ivAttachmentAction]',
  host: {
    type: 'button',
    'data-slot': 'attachment-action',
    '[class]': 'classes()',
  },
})
export class IvAttachmentAction {
  readonly variant = input<ButtonVariants['variant']>('ghost')
  readonly size = input<ButtonVariants['size']>('icon-xs')
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn(buttonVariants({ variant: this.variant(), size: this.size() }), 'cn-attachment-action', this.class()),
  )
}

/** Makes the whole attachment clickable (open, preview): a button, or a link with `a[ivAttachmentTrigger]`. */
@Directive({
  selector: 'button[ivAttachmentTrigger], a[ivAttachmentTrigger]',
  host: {
    'data-slot': 'attachment-trigger',
    '[attr.type]': 'type',
    '[class]': 'classes()',
  },
})
export class IvAttachmentTrigger {
  protected readonly type = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'BUTTON' ? 'button' : null
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-attachment-trigger absolute inset-0 z-10 outline-none', this.class()))
}

/** A row of attachments that scrolls sideways and snaps. */
@Component({
  selector: 'iv-attachment-group',
  host: {
    'data-slot': 'attachment-group',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvAttachmentGroup {
  readonly class = input('')

  // shadcn writes `scrollbar-none`, which no stylesheet defines; `no-scrollbar` is its own utility for this.
  protected readonly classes = computed(() =>
    cn(
      'cn-attachment-group flex min-w-0 scroll-fade-x snap-x snap-mandatory no-scrollbar overflow-x-auto overscroll-x-contain *:data-[slot=attachment]:flex-none *:data-[slot=attachment]:snap-start',
      this.class(),
    ),
  )
}

export const IV_ATTACHMENT_IMPORTS = [
  IvAttachmentGroup,
  IvAttachment,
  IvAttachmentMedia,
  IvAttachmentContent,
  IvAttachmentTitle,
  IvAttachmentDescription,
  IvAttachmentActions,
  IvAttachmentAction,
  IvAttachmentTrigger,
] as const

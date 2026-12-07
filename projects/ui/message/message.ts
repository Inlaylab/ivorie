import { Component, ChangeDetectionStrategy, computed, input } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'

@Component({
  selector: 'iv-message-group',
  host: {
    'data-slot': 'message-group',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvMessageGroup {
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-message-group flex min-w-0 flex-col', this.class()))
}

/** One message in a thread: avatar and content. `align="end"` puts it on the other side, for the user's own. */
@Component({
  selector: 'iv-message',
  host: {
    'data-slot': 'message',
    '[attr.data-align]': 'align()',
    // A static align="end" attribute would also right-align the text inside.
    '[attr.align]': 'null',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvMessage {
  readonly align = input<'start' | 'end'>('start')
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn('cn-message group/message relative flex w-full min-w-0 data-[align=end]:flex-row-reverse', this.class()),
  )
}

@Component({
  selector: 'iv-message-avatar',
  host: {
    'data-slot': 'message-avatar',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvMessageAvatar {
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn('cn-message-avatar flex w-fit shrink-0 items-center justify-center self-end overflow-hidden rounded-full bg-muted', this.class()),
  )
}

@Component({
  selector: 'iv-message-content',
  host: {
    'data-slot': 'message-content',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvMessageContent {
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-message-content flex w-full min-w-0 flex-col wrap-break-word', this.class()))
}

@Component({
  selector: 'iv-message-header',
  host: {
    'data-slot': 'message-header',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvMessageHeader {
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-message-header flex max-w-full min-w-0 items-center', this.class()))
}

@Component({
  selector: 'iv-message-footer',
  host: {
    'data-slot': 'message-footer',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvMessageFooter {
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn('cn-message-footer flex max-w-full min-w-0 items-center group-data-[align=end]/message:justify-end', this.class()),
  )
}

export const IV_MESSAGE_IMPORTS = [IvMessageGroup, IvMessage, IvMessageAvatar, IvMessageContent, IvMessageHeader, IvMessageFooter] as const

import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'

/**
 * A notice across the page or a section. Bind `[(open)]` and keep the dismissal yourself (storage, your API), so
 * it stays closed.
 */
@Component({
  selector: 'iv-banner',
  host: {
    'data-slot': 'banner',
    role: 'region',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.data-variant]': 'variant()',
    '[hidden]': '!open()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvBanner {
  readonly open = model(true)
  readonly variant = input<'default' | 'destructive'>('default')
  readonly ariaLabel = input('Announcement', { alias: 'aria-label' })
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn('cn-banner flex w-full items-center gap-3 [&[hidden]]:hidden', this.class()),
  )
}

/** Closes the banner it sits in. */
@Component({
  selector: 'button[ivBannerClose]',
  imports: [IvIcon],
  host: {
    type: 'button',
    'data-slot': 'banner-close',
    '[attr.aria-label]': 'ariaLabel()',
    '[class]': 'classes()',
    '(click)': 'banner.open.set(false)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg ivIcon="x" aria-hidden="true"></svg>`,
})
export class IvBannerClose {
  protected readonly banner = inject(IvBanner)
  readonly ariaLabel = input('Dismiss', { alias: 'aria-label' })
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn('cn-banner-close ml-auto grid size-8 shrink-0 place-items-center outline-none [&_svg]:size-4', this.class()),
  )
}

export const IV_BANNER_IMPORTS = [IvBanner, IvBannerClose] as const

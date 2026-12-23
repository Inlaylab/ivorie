import { Directive, computed, input } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'

/** Key and value rows for a detail page: `<dl ivDescriptionList>` with one `ivDescriptionItem` per pair. */
@Directive({
  selector: 'dl[ivDescriptionList]',
  host: { 'data-slot': 'description-list', '[attr.data-orientation]': 'orientation()', '[class]': 'classes()' },
})
export class IvDescriptionList {
  /** `horizontal` puts the term beside its details where there is room. */
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal')
  readonly class = input('')
  protected readonly classes = computed(() => cn('cn-description-list group/dl @container grid', this.class()))
}

@Directive({
  selector: '[ivDescriptionItem]',
  host: { 'data-slot': 'description-item', '[class]': 'classes()' },
})
export class IvDescriptionItem {
  readonly class = input('')
  protected readonly classes = computed(() =>
    cn(
      'cn-description-item grid gap-1 group-data-[orientation=horizontal]/dl:@sm:grid-cols-[minmax(0,12rem)_1fr] group-data-[orientation=horizontal]/dl:@sm:gap-4',
      this.class(),
    ),
  )
}

@Directive({
  selector: 'dt[ivDescriptionTerm]',
  host: { 'data-slot': 'description-term', '[class]': 'classes()' },
})
export class IvDescriptionTerm {
  readonly class = input('')
  protected readonly classes = computed(() => cn('cn-description-term', this.class()))
}

@Directive({
  selector: 'dd[ivDescriptionDetails]',
  host: { 'data-slot': 'description-details', '[class]': 'classes()' },
})
export class IvDescriptionDetails {
  readonly class = input('')
  protected readonly classes = computed(() => cn('cn-description-details min-w-0', this.class()))
}

export const IV_DESCRIPTION_LIST_IMPORTS = [IvDescriptionList, IvDescriptionItem, IvDescriptionTerm, IvDescriptionDetails] as const

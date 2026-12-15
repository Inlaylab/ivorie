import { Directive, ElementRef, computed, inject, input } from '@angular/core'
import { Toolbar, ToolbarWidget, ToolbarWidgetGroup } from '@angular/aria/toolbar'
import { cn } from '@inlaylab/ivorie/core'

/** A row (or column) of controls with one tab stop. The arrow keys move between the controls. */
@Directive({
  selector: '[ivToolbar]',
  hostDirectives: [{ directive: Toolbar, inputs: ['orientation', 'wrap', 'softDisabled', 'disabled'] }],
  host: {
    'data-slot': 'toolbar',
    '[attr.data-orientation]': 'toolbar.orientation()',
    '[class]': 'classes()',
  },
})
export class IvToolbar {
  readonly class = input('')

  protected readonly toolbar = inject(Toolbar)
  protected readonly classes = computed(() =>
    cn('cn-toolbar flex w-fit max-w-full flex-wrap items-center data-vertical:flex-col data-vertical:items-stretch', this.class()),
  )

  constructor() {
    // A soft-disabled item stays focusable, so its click still fires. Capture on the toolbar stops it before
    // the item's own listeners run, whatever order they were added in.
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.addEventListener(
      'click',
      (event) => {
        if (!(event.target as Element).closest('[aria-disabled="true"]')) return
        event.preventDefault()
        event.stopPropagation()
      },
      true,
    )
  }
}

/** One control of the toolbar. Put it on a button or a link. */
@Directive({
  selector: 'button[ivToolbarButton], a[ivToolbarButton]',
  hostDirectives: [{ directive: ToolbarWidget, inputs: ['id', 'disabled'] }],
  // No data-slot and no class input: the element is usually an ivButton, which owns both.
  host: { class: 'cn-toolbar-button' },
})
export class IvToolbarButton {}

/** Controls that belong together. Name it with aria-label. */
@Directive({
  selector: '[ivToolbarGroup]',
  hostDirectives: [{ directive: ToolbarWidgetGroup, inputs: ['disabled'] }],
  host: {
    role: 'group',
    'data-slot': 'toolbar-group',
    '[attr.data-orientation]': 'toolbar.orientation()',
    '[class]': 'classes()',
  },
})
export class IvToolbarGroup {
  readonly class = input('')

  protected readonly toolbar = inject(Toolbar)
  protected readonly classes = computed(() =>
    cn('cn-toolbar-group flex items-center data-vertical:flex-col data-vertical:items-stretch', this.class()),
  )
}

/** A line between controls. It turns with the toolbar. */
@Directive({
  selector: '[ivToolbarSeparator]',
  host: {
    role: 'separator',
    'data-slot': 'toolbar-separator',
    '[attr.aria-orientation]': 'orientation()',
    '[attr.data-orientation]': 'orientation()',
    '[class]': 'classes()',
  },
})
export class IvToolbarSeparator {
  readonly class = input('')

  private readonly toolbar = inject(Toolbar)
  protected readonly orientation = computed(() => (this.toolbar.orientation() === 'vertical' ? 'horizontal' : 'vertical'))
  protected readonly classes = computed(() =>
    cn('cn-toolbar-separator shrink-0 self-stretch data-horizontal:h-px data-vertical:w-px', this.class()),
  )
}

export const IV_TOOLBAR_IMPORTS = [IvToolbar, IvToolbarButton, IvToolbarGroup, IvToolbarSeparator] as const

import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IV_DROPDOWN_MENU_IMPORTS } from '@inlaylab/ivorie/dropdown-menu'
import { IV_HOVER_CARD_IMPORTS } from '@inlaylab/ivorie/hover-card'
import { IV_NAVIGATION_MENU_IMPORTS } from '@inlaylab/ivorie/navigation-menu'
import { IV_POPOVER_IMPORTS } from '@inlaylab/ivorie/popover'
import { IV_TOOLTIP_IMPORTS } from '@inlaylab/ivorie/tooltip'

// `class="flex w-64"` on an overlay content also lands on its empty host element. The host must have no box,
// or it takes that room next to the trigger.
@Component({
  imports: [IV_HOVER_CARD_IMPORTS, IV_POPOVER_IMPORTS, IV_TOOLTIP_IMPORTS, IV_DROPDOWN_MENU_IMPORTS, IV_NAVIGATION_MENU_IMPORTS],
  template: `
    <iv-hover-card><iv-hover-card-content class="flex w-64" /></iv-hover-card>
    <iv-popover><iv-popover-content class="flex w-64" /></iv-popover>
    <iv-tooltip><iv-tooltip-content class="flex w-64" /></iv-tooltip>
    <iv-dropdown-menu>
      <iv-dropdown-menu-content class="flex w-64">
        <iv-dropdown-menu-sub><iv-dropdown-menu-sub-content class="flex w-64" /></iv-dropdown-menu-sub>
      </iv-dropdown-menu-content>
    </iv-dropdown-menu>
    <iv-navigation-menu>
      <ul ivNavigationMenuList><li ivNavigationMenuItem><iv-navigation-menu-content class="flex w-64" /></li></ul>
    </iv-navigation-menu>
  `,
})
class Host {}

describe('overlay content hosts', () => {
  it('take no room in the page', () => {
    const fixture = TestBed.createComponent(Host)
    fixture.detectChanges()
    for (const name of ['hover-card', 'popover', 'tooltip', 'dropdown-menu', 'navigation-menu']) {
      const host = fixture.nativeElement.querySelector(`iv-${name}-content`) as HTMLElement
      expect(host.style.display, name).toBe('contents')
    }
  })
})

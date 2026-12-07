import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvThemeSwitcher } from '@inlaylab/ivorie/theme-switcher';

@Component({
  selector: 'demo-theme-switcher',
  imports: [IvThemeSwitcher],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- This site saves its own mode under this key, so the demo reads and writes the same one. -->
    <iv-theme-switcher storageKey="ivorie-docs:appearance" />
  `,
})
export default class ThemeSwitcherDemo {}

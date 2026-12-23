import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_SCROLL_SPY_IMPORTS } from '@inlaylab/ivorie/scroll-spy';

@Component({
  selector: 'demo-scroll-spy',
  imports: [IV_SCROLL_SPY_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav ivScrollSpy class="w-48" aria-label="Page sections">
      <a ivScrollSpyLink href="docs/scroll-spy#usage">Usage</a>
      <a ivScrollSpyLink href="docs/scroll-spy#api">API</a>
      <a ivScrollSpyLink href="docs/scroll-spy#accessibility">Accessibility</a>
    </nav>
  `,
})
export default class ScrollSpyDemo {}

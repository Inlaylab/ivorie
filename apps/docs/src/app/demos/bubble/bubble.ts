import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble';

@Component({
  selector: 'demo-bubble',
  imports: [IV_BUBBLE_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-bubble-group class="w-full max-w-sm">
      <iv-bubble variant="muted"><iv-bubble-content>Is the build green?</iv-bubble-content></iv-bubble>
      <iv-bubble align="end"><iv-bubble-content>Yes, all checks passed.</iv-bubble-content></iv-bubble>
      <iv-bubble align="end" variant="secondary"><iv-bubble-content>Shipping it now.</iv-bubble-content></iv-bubble>
      <iv-bubble variant="outline"><iv-bubble-content>Thanks!</iv-bubble-content></iv-bubble>
      <iv-bubble variant="destructive"><iv-bubble-content>The deploy failed. Try again.</iv-bubble-content></iv-bubble>
    </iv-bubble-group>
  `,
})
export default class BubbleDemo {}

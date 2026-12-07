import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble';

@Component({
  selector: 'demo-bubble-reactions',
  imports: [IV_BUBBLE_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-bubble-group class="w-full max-w-sm gap-6">
      <iv-bubble variant="muted">
        <iv-bubble-content>The release notes are ready for review.</iv-bubble-content>
        <iv-bubble-reactions><span role="img" aria-label="3 people reacted with thumbs up">👍 3</span></iv-bubble-reactions>
      </iv-bubble>
      <iv-bubble align="end">
        <iv-bubble-content>Looks good. Ship it after lunch.</iv-bubble-content>
        <iv-bubble-reactions align="start"><span role="img" aria-label="1 person reacted with a rocket">🚀 1</span></iv-bubble-reactions>
      </iv-bubble>
      <iv-bubble variant="outline">
        <button ivBubbleContent type="button">Show the full changelog</button>
      </iv-bubble>
    </iv-bubble-group>
  `,
})
export default class BubbleReactionsDemo {}

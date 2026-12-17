import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvTextReveal } from '@inlaylab/ivorie/text-reveal';

@Component({
  selector: 'demo-text-reveal',
  imports: [IvButton, IvTextReveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center gap-4 text-center">
      <p class="max-w-sm text-lg"><iv-text-reveal [text]="text()" /></p>
      <button ivButton variant="outline" (click)="more()">Add a sentence</button>
    </div>
  `,
})
export default class TextRevealDemo {
  protected readonly text = signal('The migration finished with no failed rows.');

  protected more(): void {
    this.text.update((t) => t + ' The old table can go.');
  }
}

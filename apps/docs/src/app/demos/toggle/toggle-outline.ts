import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvToggle } from '@inlaylab/ivorie/toggle';
import { NgIcon } from '@ng-icons/core';
import { lucideItalic } from '@ng-icons/lucide';

@Component({
  selector: 'demo-toggle-outline',
  imports: [IvToggle, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center gap-3">
      <p class="text-muted-foreground text-sm">Outline style with a text label.</p>
      <button ivToggle variant="outline" [(pressed)]="italic"><ng-icon [svg]="italicIcon" size="16" />Italic</button>
      <p class="text-muted-foreground text-sm">Pressed: {{ italic() }}</p>
    </div>
  `,
})
export default class ToggleOutlineDemo {
  protected readonly italicIcon = lucideItalic;

  protected readonly italic = signal(true);
}

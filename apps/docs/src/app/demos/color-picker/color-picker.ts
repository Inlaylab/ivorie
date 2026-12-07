import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvColorPicker } from '@inlaylab/ivorie/color-picker';

@Component({
  selector: 'demo-color-picker',
  imports: [IvColorPicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center gap-3">
      <iv-color-picker aria-label="Brand color" [swatches]="swatches" [(value)]="color" />
      <p class="text-muted-foreground font-mono text-sm">{{ color() }}</p>
    </div>
  `,
})
export default class ColorPickerDemo {
  protected readonly color = signal('#2563eb');
  protected readonly swatches = ['#0f172a', '#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#0891b2', '#2563eb', '#9333ea'];
}

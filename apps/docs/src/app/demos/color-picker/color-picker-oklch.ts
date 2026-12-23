import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvColorPicker } from '@inlaylab/ivorie/color-picker';

@Component({
  selector: 'demo-color-picker-oklch',
  imports: [IvColorPicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center gap-3">
      <iv-color-picker aria-label="Theme primary" format="oklch" [(value)]="primary" />
      <code class="text-muted-foreground text-sm">--primary: {{ primary() }};</code>
    </div>
  `,
})
export default class ColorPickerOklchDemo {
  protected readonly primary = signal('oklch(0.55 0.2 264)');
}

import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvColorPickerTrigger } from '@inlaylab/ivorie/color-picker';

@Component({
  selector: 'demo-color-picker-trigger',
  imports: [IvColorPickerTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-3">
      <span class="text-sm">Accent</span>
      <iv-color-picker-trigger aria-label="Accent" [swatches]="swatches" [(value)]="accent" />
    </div>
  `,
})
export default class ColorPickerTriggerDemo {
  protected readonly accent = signal('#16a34a');
  protected readonly swatches = ['#dc2626', '#ea580c', '#16a34a', '#2563eb', '#9333ea'];
}

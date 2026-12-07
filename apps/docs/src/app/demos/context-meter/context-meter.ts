import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvContextMeter } from '@inlaylab/ivorie/context-meter';

@Component({
  selector: 'demo-context-meter',
  imports: [IvContextMeter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-4">
      <iv-context-meter used="84000" max="200000" [breakdown]="breakdown" />
      <iv-context-meter used="164000" max="200000" />
      <iv-context-meter used="191000" max="200000" />
    </div>
  `,
})
export default class ContextMeterDemo {
  protected readonly breakdown = [
    { label: 'Input', tokens: 61000 },
    { label: 'Output', tokens: 23000 },
  ];
}

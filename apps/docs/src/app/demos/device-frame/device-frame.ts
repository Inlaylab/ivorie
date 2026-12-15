import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvDeviceFrame } from '@inlaylab/ivorie/device-frame';

@Component({
  selector: 'demo-device-frame',
  imports: [IvDeviceFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-device-frame class="w-full max-w-sm" url="app.example.com">
      <div class="grid gap-3 p-4">
        <div class="bg-muted h-3 w-1/3 rounded-full"></div>
        <div class="bg-muted h-24 rounded-lg"></div>
        <div class="grid grid-cols-3 gap-3">
          <div class="bg-muted h-14 rounded-lg"></div>
          <div class="bg-muted h-14 rounded-lg"></div>
          <div class="bg-muted h-14 rounded-lg"></div>
        </div>
      </div>
    </iv-device-frame>
  `,
})
export default class DeviceFrameDemo {}

import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'

/** A browser window, phone or laptop around a screenshot or a live demo. */
@Component({
  selector: 'iv-device-frame',
  host: { 'data-slot': 'device-frame', '[attr.data-variant]': 'variant()', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant() === 'browser') {
      <div data-slot="device-frame-bar" class="cn-device-frame-bar flex items-center gap-3 px-3 py-2">
        <div aria-hidden="true" class="flex gap-1.5">
          @for (dot of [1, 2, 3]; track dot) {
            <span class="cn-device-frame-dot size-2.5 rounded-full"></span>
          }
        </div>
        @if (url()) {
          <div data-slot="device-frame-url" class="cn-device-frame-url mx-auto w-full max-w-72 truncate px-2 py-0.5 text-center text-xs">
            {{ url() }}
          </div>
        }
        <span aria-hidden="true" class="w-9"></span>
      </div>
    }
    <div data-slot="device-frame-screen" class="cn-device-frame-screen relative overflow-hidden"><ng-content /></div>
    @if (variant() === 'laptop') {
      <div aria-hidden="true" class="cn-device-frame-base -mx-[4%] h-3"></div>
    }
  `,
})
export class IvDeviceFrame {
  readonly variant = input<'browser' | 'phone' | 'laptop'>('browser')
  /** Address shown in the browser bar. Plain text, not a link. */
  readonly url = input('')
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-device-frame block', this.class()))
}

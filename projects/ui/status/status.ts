import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'

export type IvStatusValue = 'ok' | 'warn' | 'error' | 'busy' | 'off'

const NAMES: Record<IvStatusValue, string> = { ok: 'OK', warn: 'Warning', error: 'Error', busy: 'Busy', off: 'Off' }

/** A colored dot beside a label: a service, a person, a job. The state is also read out, not only colored. */
@Component({
  selector: 'iv-status',
  host: { 'data-slot': 'status', '[attr.data-status]': 'status()', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span data-slot="status-dot" aria-hidden="true" class="cn-status-dot size-2 shrink-0 rounded-full"></span>
    <ng-content />
    <span class="sr-only">, {{ statusLabel() || names[status()] }}</span>
  `,
})
export class IvStatus {
  readonly status = input<IvStatusValue>('ok')
  /** The state in words, for screen readers. */
  readonly statusLabel = input('')
  readonly class = input('')

  protected readonly names = NAMES
  protected readonly classes = computed(() => cn('cn-status group/status inline-flex items-center gap-2', this.class()))
}

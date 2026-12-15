import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { LockKey, PlaygroundLook } from './playground-look';

/** A lock beside a playground choice: Shuffle leaves a locked choice as it is. */
@Component({
  selector: 'docs-lock',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <button
      type="button"
      class="docs-lock"
      [attr.aria-pressed]="on()"
      [attr.aria-label]="'Lock ' + label()"
      [title]="on() ? 'Locked: Shuffle keeps it' : 'Lock it for Shuffle'"
      (click)="look().toggleLock(key())"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
        <path [attr.d]="on() ? 'M7 11V7a5 5 0 0 1 10 0v4' : 'M7 11V7a5 5 0 0 1 9.9-1'" />
      </svg>
    </button>
  `,
})
export class LockToggle {
  readonly look = input.required<PlaygroundLook>();
  readonly key = input.required<LockKey>();
  /** Lower case, after "Lock": "accent", "mono font". */
  readonly label = input.required<string>();
  protected readonly on = computed(() => this.look().locks().has(this.key()));
}

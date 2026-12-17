import { ChangeDetectionStrategy, Component } from '@angular/core'

/** The Acme mark and name. Replace with your logo. */
@Component({
  selector: 'app-footer-01-wordmark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex items-center gap-2' },
  template: `
    <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path d="M12 3 21 20H3Z" stroke-linejoin="round" />
    </svg>
    <span class="font-heading text-lg font-semibold">Acme</span>
  `,
})
export class Wordmark {}

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IvReveal } from '@inlaylab/ivorie/reveal';

@Component({
  selector: 'demo-reveal',
  imports: [IV_CARD_IMPORTS, IvReveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="h-48 w-full max-w-xs overflow-y-auto rounded-lg border p-4" tabindex="0" role="group" aria-label="Scroll to reveal">
      <p class="text-muted-foreground flex h-48 items-center justify-center text-sm">Scroll down</p>
      <iv-card ivReveal>
        <iv-card-header>
          <iv-card-title>Backups</iv-card-title>
          <iv-card-description>Every 6 hours, kept 30 days.</iv-card-description>
        </iv-card-header>
      </iv-card>
    </div>
  `,
})
export default class RevealDemo {}

import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IV_SUGGESTIONS_IMPORTS } from '@inlaylab/ivorie/suggestions';

@Component({
  selector: 'demo-suggestions-wrap',
  imports: [IV_SUGGESTIONS_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-md flex-col items-center gap-4 text-sm">
      <iv-suggestions class="flex-wrap justify-center" (pick)="picked.set($event)">
        <button ivSuggestion value="Summarize last week’s incidents">Incidents</button>
        <button ivSuggestion value="Draft release notes for 2.4">Release notes</button>
        <button ivSuggestion value="Explain the invoice export">Invoice export</button>
        <button ivSuggestion value="Find the slowest endpoints">Slow endpoints</button>
      </iv-suggestions>
      <p class="text-muted-foreground min-h-5 text-center" aria-live="polite">{{ picked() }}</p>
    </div>
  `,
})
export default class SuggestionsWrapDemo {
  protected readonly picked = signal('');
}

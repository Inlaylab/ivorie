import { ChangeDetectionStrategy, Component } from '@angular/core';

/** The 404 drawing: a path of nodes where one segment is missing. */
@Component({
  selector: 'docs-line-lost',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block text-foreground' },
  template: `
    <svg viewBox="0 0 400 160" width="100%" role="img" aria-label="A path of nodes with one segment missing">
      <path class="docs-draw" d="M30 110C80 110 80 50 130 50H180" fill="none" stroke="currentColor" stroke-width="4" vector-effect="non-scaling-stroke" />
      <path class="docs-draw" style="--d: 0.6s" d="M240 50H270C320 50 320 110 370 110" fill="none" stroke="currentColor" stroke-width="4" vector-effect="non-scaling-stroke" />
      <g class="fill-(--docs-ground)" stroke="currentColor" stroke-width="3">
        <circle cx="30" cy="110" r="6" /><circle cx="130" cy="50" r="6" /><circle cx="270" cy="50" r="6" /><circle cx="370" cy="110" r="6" />
      </g>
      <g class="fill-(--docs-ground)" stroke="currentColor" stroke-width="3">
        <circle class="docs-node" style="--d: 1.4s" cx="180" cy="50" r="6" />
        <circle class="docs-node" style="--d: 1.6s" cx="240" cy="50" r="6" />
      </g>
    </svg>
  `,
})
export class DocsLineLost {}

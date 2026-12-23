import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IvHeading, IvProse } from '@inlaylab/ivorie/typography';

@Component({
  selector: 'demo-typography',
  imports: [IvHeading, IvProse],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article ivProse class="w-full">
      <h3 ivHeading>Version 4.2</h3>
      <p>Builds now run on <a href="#typography">smaller runners</a> by default.</p>
      <ul>
        <li>Cold starts take 9 seconds, down from 31.</li>
        <li>Set <code>runner: large</code> to keep the old size.</li>
      </ul>
      <blockquote>Existing pipelines do not change until you save them.</blockquote>
    </article>
  `,
})
export default class TypographyDemo {}

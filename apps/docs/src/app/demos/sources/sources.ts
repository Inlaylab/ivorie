import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_SOURCES_IMPORTS } from '@inlaylab/ivorie/sources';

@Component({
  selector: 'demo-sources',
  imports: [IV_SOURCES_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-md flex-col gap-3 text-sm">
      <p>Each key can send 600 requests a minute.<iv-citation [source]="sources[0]" index="1" /></p>
      <iv-sources [sources]="sources" />
    </div>
  `,
})
export default class SourcesDemo {
  protected readonly sources = [
    { title: 'Rate limits', url: 'https://example.com/limits', snippet: '600 requests a minute per key.' },
    { title: 'API keys', url: 'https://example.com/keys' },
  ];
}

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { lucideGlobe, lucideLink } from '@ng-icons/lucide';
import { IV_TRACE_IMPORTS } from '@inlaylab/ivorie/trace';

@Component({
  selector: 'demo-trace-sources',
  imports: [IV_TRACE_IMPORTS, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-trace class="w-full max-w-lg">
      <iv-trace-collapsible [open]="true">
        <button ivTraceCollapsibleTrigger>
          <iv-trace-line>
            <iv-trace-icon><ng-icon [svg]="globeIcon" size="16" /></iv-trace-icon>
            <iv-trace-title>Searched the web</iv-trace-title>
            <iv-trace-description>{{ sources.length }} sources</iv-trace-description>
          </iv-trace-line>
        </button>
        <iv-trace-collapsible-content>
          <ul class="flex flex-col gap-1">
            @for (s of sources; track s.url) {
              <li>
                <a [href]="s.url" target="_blank" rel="noreferrer">
                  <iv-trace-line>
                    <iv-trace-icon><ng-icon [svg]="linkIcon" size="16" /></iv-trace-icon>
                    <iv-trace-title>{{ s.title }}</iv-trace-title>
                    <iv-trace-description>{{ s.host }}</iv-trace-description>
                  </iv-trace-line>
                </a>
              </li>
            }
          </ul>
        </iv-trace-collapsible-content>
      </iv-trace-collapsible>
    </iv-trace>
  `,
})
export default class TraceSourcesDemo {
  protected readonly globeIcon = lucideGlobe;
  protected readonly linkIcon = lucideLink;
  protected readonly sources = [
    { title: 'Signals', host: 'angular.dev', url: 'https://angular.dev/guide/signals' },
    { title: 'Zoneless change detection', host: 'angular.dev', url: 'https://angular.dev/guide/zoneless' },
    { title: 'Stream protocols', host: 'ai-sdk.dev', url: 'https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol' },
  ];
}

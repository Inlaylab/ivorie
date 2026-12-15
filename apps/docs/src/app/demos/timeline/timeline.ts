import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_TIMELINE_IMPORTS } from '@inlaylab/ivorie/timeline';
import { IvIcon } from '@inlaylab/ivorie/icon';

@Component({
  selector: 'demo-timeline',
  imports: [IV_TIMELINE_IMPORTS, IvIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol ivTimeline class="w-full max-w-sm" aria-label="Deploy 418">
      <li ivTimelineItem>
        <span ivTimelineMarker><svg ivIcon="check"></svg></span>
        <h3 ivTimelineTitle>Build passed</h3>
        <p ivTimelineDescription>412 tests in 3 min 40 s.</p>
        <time ivTimelineTime datetime="2026-12-10T09:12">09:12</time>
      </li>
      <li ivTimelineItem>
        <h3 ivTimelineTitle>Deployed to staging</h3>
        <p ivTimelineDescription>Ana approved the release.</p>
        <time ivTimelineTime datetime="2026-12-10T09:31">09:31</time>
      </li>
      <li ivTimelineItem>
        <h3 ivTimelineTitle>Waiting for production</h3>
        <p ivTimelineDescription>The window opens at 14:00.</p>
      </li>
    </ol>
  `,
})
export default class TimelineDemo {}

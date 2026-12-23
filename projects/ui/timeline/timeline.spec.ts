import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { IV_TIMELINE_IMPORTS } from './timeline';

@Component({
  imports: [IV_TIMELINE_IMPORTS],
  template: `
    <ol ivTimeline [orientation]="orientation()" aria-label="Order history">
      <li ivTimelineItem>
        <time ivTimelineTime datetime="2026-03-02">2 March</time>
        <h3 ivTimelineTitle>Shipped</h3>
        <p ivTimelineDescription>Left the warehouse.</p>
      </li>
      <li ivTimelineItem><span ivTimelineMarker>✓</span><h3 ivTimelineTitle>Delivered</h3></li>
    </ol>
  `,
})
class Host {
  readonly orientation = signal<'vertical' | 'horizontal'>('vertical');
}

describe('Timeline', () => {
  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('is an ordered list of events', async () => {
    const { el, fixture } = await render();
    const list = el.querySelector('ol')!;
    expect(list.dataset['slot']).toBe('timeline');
    expect(list.dataset['orientation']).toBe('vertical');
    expect(el.querySelectorAll('[data-slot="timeline-item"]').length).toBe(2);
    await expect(el).toHaveNoViolations();
    fixture.componentInstance.orientation.set('horizontal');
    await fixture.whenStable();
    expect(list.dataset['orientation']).toBe('horizontal');
  });

  it('draws a dot unless the item brings its own marker', async () => {
    const { el } = await render();
    const [first, second] = el.querySelectorAll('li');
    expect(first.querySelector('[data-slot="timeline-marker"]')).toBeNull();
    expect(first.className).toContain('has-data-[slot=timeline-marker]');
    const marker = second.querySelector('[data-slot="timeline-marker"]')!;
    expect(marker.getAttribute('aria-hidden')).toBe('true');
  });
});

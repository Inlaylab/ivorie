import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IV_SCROLL_SPY_IMPORTS } from './scroll-spy';

@Component({
  imports: [IV_SCROLL_SPY_IMPORTS],
  template: `
    <nav ivScrollSpy aria-label="On this page">
      <a ivScrollSpyLink href="#install">Install</a>
      <a ivScrollSpyLink href="#usage">Usage</a>
    </nav>
    <section id="install"><h2>Install</h2></section>
    <section id="usage"><h2>Usage</h2></section>
  `,
})
class Host {}

describe('Scroll spy', () => {
  let report: (id: string, visible: boolean) => void;

  beforeEach(() => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: (e: { target: Element; isIntersecting: boolean }[]) => void) {
          report = (id, isIntersecting) => cb([{ target: document.getElementById(id)!, isIntersecting }]);
        }
        observe() {}
        disconnect() {}
      },
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it('marks the link of the first section on screen', async () => {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    await fixture.whenStable();
    const [install, usage] = fixture.nativeElement.querySelectorAll('a') as NodeListOf<HTMLAnchorElement>;
    const current = () => [install, usage].map((a) => a.getAttribute('aria-current'));

    report('usage', true);
    await fixture.whenStable();
    expect(current()).toEqual([null, 'location']);
    report('install', true);
    await fixture.whenStable();
    expect(current()).toEqual(['location', null]);
    report('install', false);
    await fixture.whenStable();
    expect(current()).toEqual([null, 'location']);
    // Between two headings nothing intersects: the last one stays marked.
    report('usage', false);
    await fixture.whenStable();
    expect(current()).toEqual([null, 'location']);
    await expect(fixture.nativeElement).toHaveNoViolations();
    fixture.nativeElement.remove();
  });
});

import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { fakeBrowser } from '@inlaylab/ivorie/testing';
import { IvBorderBeam } from './border-beam';

@Component({
  imports: [IvBorderBeam],
  template: `<div><iv-border-beam [active]="active()" duration="6" /><p>Running tests</p></div>`,
})
class Host {
  readonly active = signal(true);
}

describe('IvBorderBeam', () => {
  let page: ReturnType<typeof fakeBrowser>;
  beforeEach(() => (page = fakeBrowser(document)));
  afterEach(() => page.restore());

  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement.querySelector('iv-border-beam') as HTMLElement };
  }

  it('runs while active, as decoration', async () => {
    const { el, fixture } = await render();
    expect(el.dataset['slot']).toBe('border-beam');
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.hasAttribute('data-active')).toBe(true);
    expect(el.style.getPropertyValue('--iv-beam-duration')).toBe('6s');
    fixture.componentInstance.active.set(false);
    await fixture.whenStable();
    expect(el.hasAttribute('data-active')).toBe(false);
    await expect(fixture.nativeElement).toHaveNoViolations();
  });

  it('stops off screen', async () => {
    const { el, fixture } = await render();
    page.see(false);
    await fixture.whenStable();
    expect(el.hasAttribute('data-paused')).toBe(true);
    page.see(true);
    await fixture.whenStable();
    expect(el.hasAttribute('data-paused')).toBe(false);
  });
});

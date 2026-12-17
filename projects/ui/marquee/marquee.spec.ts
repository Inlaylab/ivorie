import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { fakeBrowser } from '@inlaylab/ivorie/testing';
import { IvMarquee } from './marquee';

@Component({
  imports: [IvMarquee],
  template: `<iv-marquee aria-label="Customers" duration="20" [reverse]="true"><ng-template><a href="/acme">Acme</a></ng-template></iv-marquee>`,
})
class Host {}

describe('IvMarquee', () => {
  let page: ReturnType<typeof fakeBrowser>;
  beforeEach(() => (page = fakeBrowser(document)));
  afterEach(() => page.restore());

  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement.querySelector('iv-marquee') as HTMLElement };
  }

  it('shows the content twice, the copy hidden from people and focus', async () => {
    const { el, fixture } = await render();
    const copies = el.querySelectorAll('[data-slot="marquee-content"]');
    expect(copies.length).toBe(2);
    expect(copies[0].hasAttribute('aria-hidden')).toBe(false);
    expect(copies[1].getAttribute('aria-hidden')).toBe('true');
    expect(copies[1].hasAttribute('inert')).toBe(true);
    expect(el.getAttribute('role')).toBe('group');
    expect(el.style.getPropertyValue('--iv-marquee-duration')).toBe('20s');
    expect(el.hasAttribute('data-reverse')).toBe(true);
    await expect(fixture.nativeElement).toHaveNoViolations();
  });

  it('the button pauses and resumes', async () => {
    const { el, fixture } = await render();
    page.see(true);
    const button = el.querySelector('button')!;
    expect(button.getAttribute('aria-label')).toBe('Pause scrolling');
    expect(el.hasAttribute('data-paused')).toBe(false);
    button.click();
    await fixture.whenStable();
    expect(el.hasAttribute('data-paused')).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    button.click();
    await fixture.whenStable();
    expect(el.hasAttribute('data-paused')).toBe(false);
  });

  it('stops off screen', async () => {
    const { el, fixture } = await render();
    page.see(false);
    await fixture.whenStable();
    expect(el.hasAttribute('data-paused')).toBe(true);
  });
});

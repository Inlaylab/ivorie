import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { fakeBrowser } from '@inlaylab/ivorie/testing';
import { IvConnector } from './connector';

@Component({
  imports: [IvConnector],
  template: `<div><span #a>Webhook</span><span #b>Queue</span><iv-connector [from]="a" [to]="b" [active]="active()" /></div>`,
})
class Host {
  readonly active = signal(false);
}

describe('IvConnector', () => {
  let page: ReturnType<typeof fakeBrowser>;
  beforeEach(() => (page = fakeBrowser(document)));
  afterEach(() => page.restore());

  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const el = root.querySelector('iv-connector') as HTMLElement;
    const [a, b] = root.querySelectorAll('span');
    const at = (target: Element, x: number, y: number, width: number, height: number) =>
      (target.getBoundingClientRect = () => ({ left: x, top: y, width, height }) as DOMRect);
    at(el, 10, 10, 200, 100);
    at(a, 10, 10, 40, 20);
    at(b, 110, 50, 40, 20);
    page.resize();
    await fixture.whenStable();
    return { fixture, el };
  }

  it('draws a line between the two elements, in its own coordinates', async () => {
    const { el, fixture } = await render();
    expect(el.dataset['slot']).toBe('connector');
    expect(el.getAttribute('aria-hidden')).toBe('true');
    const paths = el.querySelectorAll('path');
    expect(paths.length).toBe(1);
    expect(paths[0].getAttribute('d')).toBe('M 40 10 C 70 10, 70 50, 100 50');
    await expect(fixture.nativeElement).toHaveNoViolations();
  });

  it('shows a moving dash while active', async () => {
    const { el, fixture } = await render();
    fixture.componentInstance.active.set(true);
    await fixture.whenStable();
    expect(el.hasAttribute('data-active')).toBe(true);
    expect(el.querySelectorAll('path').length).toBe(2);
  });
});

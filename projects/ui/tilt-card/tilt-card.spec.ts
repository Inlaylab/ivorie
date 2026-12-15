import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { fakeBrowser } from '@inlaylab/ivorie/testing';
import { IvTiltCard } from './tilt-card';

@Component({ imports: [IvTiltCard], template: `<div ivTiltCard tilt="10"><a href="/p">Project</a></div>` })
class Host {}

describe('IvTiltCard', () => {
  let page: ReturnType<typeof fakeBrowser>;
  beforeEach(() => (page = fakeBrowser(document)));
  afterEach(() => page.restore());

  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('div') as HTMLElement;
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100 }) as DOMRect;
    const move = (x: number, y: number, pointerType = 'mouse') =>
      el.dispatchEvent(Object.assign(new MouseEvent('pointermove', { clientX: x, clientY: y }), { pointerType }));
    return { fixture, el, move };
  }

  it('leans toward the pointer and rests when it leaves', async () => {
    const { el, move, fixture } = await render();
    move(200, 0);
    expect(el.style.transform).toBe('perspective(1000px) rotateX(10deg) rotateY(10deg)');
    el.dispatchEvent(new MouseEvent('pointerleave'));
    expect(el.style.transform).toBe('');
    expect(el.hasAttribute('data-tilt')).toBe(true);
    await expect(fixture.nativeElement).toHaveNoViolations();
  });

  it('does nothing for touch or under reduced motion', async () => {
    const { el, move } = await render();
    move(200, 0, 'touch');
    expect(el.style.transform).toBe('');
    page.state.reduced = true;
    move(200, 0);
    expect(el.style.transform).toBe('');
  });
});

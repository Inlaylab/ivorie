import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser, fakeWebGl } from '@inlaylab/ivorie/testing';
import { IvLightField } from './light-field';

@Component({
  imports: [IvLightField],
  template: '<iv-light-field class="p-8"><button type="button">Send</button></iv-light-field>',
})
class Host {}

describe('IvLightField', () => {
  let page: ReturnType<typeof fakeBrowser>;
  beforeEach(() => (page = fakeBrowser(document)));
  afterEach(() => {
    vi.restoreAllMocks();
    page.restore();
  });

  async function render(gl: unknown) {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(((type: string) => (type === 'webgl' ? gl : null)) as never);
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('iv-light-field') as HTMLElement;
    const canvas = el.querySelector('canvas')!;
    Object.defineProperty(canvas, 'clientWidth', { value: 200 });
    Object.defineProperty(canvas, 'clientHeight', { value: 100 });
    canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100 }) as DOMRect;
    return { fixture, el, canvas };
  }

  /** On screen, sized, then enough frames for the light to settle. */
  function settle() {
    for (let i = 0; i < 300; i++) page.step();
  }

  it('shows its content over a hidden canvas', async () => {
    const { el, canvas, fixture } = await render(null);
    expect(el.dataset['slot']).toBe('light-field');
    expect(el.className).toContain('p-8');
    expect(el.querySelector('button')!.textContent).toBe('Send');
    expect(canvas.getAttribute('aria-hidden')).toBe('true');
    await expect(fixture.nativeElement).toHaveNoViolations();
  });

  it('without WebGL it stays still: the CSS picture shows', async () => {
    const { el } = await render(null);
    expect(el.hasAttribute('data-live')).toBe(false);
  });

  it('the light comes in once, rests, then follows the pointer', async () => {
    const { gl, uniforms } = fakeWebGl();
    const { el, canvas } = await render(gl);
    expect(el.hasAttribute('data-live')).toBe(true);
    page.resize();
    page.see(true);
    page.step();
    const at = (axis: 0 | 1) => uniforms['u_light'][axis] / [canvas.width, canvas.height][axis];
    const start = at(0);
    settle();
    expect(at(0)).toBeGreaterThan(start);
    // Resting top left. Shader pixels count from the bottom left.
    expect(at(0)).toBeCloseTo(0.28, 1);
    expect(at(1)).toBeCloseTo(0.75, 1);
    expect(page.queued()).toBe(0);

    el.dispatchEvent(new MouseEvent('pointermove', { clientX: 180, clientY: 90 }));
    settle();
    expect(at(0)).toBeCloseTo(0.9, 1);
    expect(at(1)).toBeCloseTo(0.1, 1);

    el.dispatchEvent(new MouseEvent('pointerleave'));
    settle();
    expect(at(0)).toBeCloseTo(0.28, 1);
  });

  it('under reduced motion the light stays at rest', async () => {
    page.state.reduced = true;
    const { gl, uniforms } = fakeWebGl();
    const { el, canvas } = await render(gl);
    page.resize();
    page.see(true);
    page.step();
    const rest = [...uniforms['u_light']];
    expect(rest[0] / canvas.width).toBeCloseTo(0.28, 1);
    el.dispatchEvent(new MouseEvent('pointermove', { clientX: 180, clientY: 90 }));
    page.step();
    expect(uniforms['u_light']).toEqual(rest);
    expect(page.queued()).toBe(0);
  });

  it('a lost context brings the still picture back', async () => {
    const { el, canvas, fixture } = await render(fakeWebGl().gl);
    canvas.dispatchEvent(new Event('webglcontextlost'));
    await fixture.whenStable();
    expect(el.hasAttribute('data-live')).toBe(false);
  });

  it('frees the context when removed', async () => {
    const { gl, calls } = fakeWebGl();
    const { fixture } = await render(gl);
    fixture.destroy();
    expect(calls).toContain('loseContext');
  });
});

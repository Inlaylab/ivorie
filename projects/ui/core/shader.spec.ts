import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser, fakeWebGl } from '@inlaylab/ivorie/testing';
import { ivShader } from './shader';

describe('ivShader', () => {
  let page: ReturnType<typeof fakeBrowser>;
  beforeEach(() => (page = fakeBrowser(document)));
  afterEach(() => page.restore());

  function canvas(gl: unknown) {
    const el = document.createElement('canvas');
    el.getContext = (() => gl) as never;
    Object.defineProperty(el, 'clientWidth', { value: 200 });
    Object.defineProperty(el, 'clientHeight', { value: 100 });
    return el;
  }

  it('is null without WebGL and when the shader does not link', () => {
    expect(ivShader(canvas(null), 'void main(){}', () => {})).toBeNull();
    expect(ivShader(canvas(fakeWebGl({ linked: false }).gl), 'broken', () => {})).toBeNull();
  });

  it('draws once it is on screen, and stops when the frame says it is done', () => {
    const frame = vi.fn(() => false);
    const shader = ivShader(canvas(fakeWebGl().gl), 'void main(){}', frame)!;
    page.step();
    expect(frame).not.toHaveBeenCalled();
    page.see(true);
    page.step();
    page.step();
    expect(frame).toHaveBeenCalledTimes(1);
    shader.redraw();
    page.step();
    expect(frame).toHaveBeenCalledTimes(2);
  });

  it('keeps drawing while the frame returns true, but not off screen or in a hidden tab', () => {
    const frame = vi.fn(() => true);
    ivShader(canvas(fakeWebGl().gl), 'void main(){}', frame);
    page.see(true);
    page.step();
    page.step();
    expect(frame).toHaveBeenCalledTimes(2);

    // The frame already queued may still run; no further one is asked for.
    page.see(false);
    page.step();
    expect(page.queued()).toBe(0);

    const drawn = frame.mock.calls.length;
    page.state.hidden = true;
    page.see(true);
    page.step();
    expect(frame).toHaveBeenCalledTimes(drawn);

    page.state.hidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
    page.step();
    expect(frame).toHaveBeenCalledTimes(drawn + 1);
  });

  it('reduced motion draws one still frame', () => {
    page.state.reduced = true;
    const frame = vi.fn((_: { still: boolean }) => true);
    ivShader(canvas(fakeWebGl().gl), 'void main(){}', frame);
    page.see(true);
    page.step();
    page.step();
    expect(frame).toHaveBeenCalledTimes(1);
    expect(frame.mock.calls[0][0].still).toBe(true);
  });

  it('sizes the canvas to its box, at no more than 1.5 pixels per CSS pixel', () => {
    const el = canvas(fakeWebGl().gl);
    ivShader(el, 'void main(){}', () => false);
    page.resize();
    expect([el.width, el.height]).toEqual([300, 150]);
  });

  it('a lost context hides the canvas, so the picture under it shows', () => {
    const el = canvas(fakeWebGl().gl);
    ivShader(el, 'void main(){}', () => false);
    el.dispatchEvent(new Event('webglcontextlost'));
    expect(el.hidden).toBe(true);
  });

  it('destroy stops the loop and frees the context', () => {
    const { gl, calls } = fakeWebGl();
    const el = canvas(gl);
    const frame = vi.fn(() => true);
    const shader = ivShader(el, 'void main(){}', frame)!;
    page.see(true);
    shader.destroy();
    page.step();
    shader.redraw();
    page.step();
    expect(frame).not.toHaveBeenCalled();
    expect(calls).toContain('loseContext');
    el.dispatchEvent(new Event('webglcontextlost'));
    expect(el.hidden).toBe(false);
  });
});
